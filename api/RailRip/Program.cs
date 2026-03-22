using System.Collections.Concurrent;
using Microsoft.Extensions.FileProviders;
using RailRip;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

var config = app.Configuration;
var vncHost   = config["Vnc:Host"]     ?? "127.0.0.1";
var vncPassword = config["Vnc:Password"];

// ── Session management ───────────────────────────────────────────────────────
// Port pool: each demo user gets a unique port in this range for their tunnel.
const int PortRangeStart = 59000;
const int PortRangeEnd   = 59099; // 100 concurrent users max
const int SessionTtlMins = 15;

var sessions  = new ConcurrentDictionary<string, DemoSession>();
var usedPorts = new ConcurrentDictionary<int, string>(); // port → sessionId

int? TryAllocatePort()
{
    // Clean expired sessions first
    var expired = sessions.Values
        .Where(s => DateTime.UtcNow - s.CreatedAt > TimeSpan.FromMinutes(SessionTtlMins))
        .ToList();
    foreach (var s in expired)
    {
        if (sessions.TryRemove(s.Id, out var removed))
        {
            usedPorts.TryRemove(removed.Port, out _);
            _ = removed.Vnc?.DisposeAsync();
            Console.WriteLine($"Session {s.Id} expired, port {s.Port} freed.");
        }
    }

    for (int port = PortRangeStart; port <= PortRangeEnd; port++)
    {
        if (!usedPorts.TryAdd(port, "pending")) continue;

        // Verify the port isn't still held by a stale sshd tunnel
        if (!IsPortBound(port)) return port;

        usedPorts.TryRemove(port, out _);
        Console.WriteLine($"Port {port} skipped — still bound by stale tunnel.");
    }

    return null;
}

bool IsPortBound(int port)
{
    try
    {
        var l = new System.Net.Sockets.TcpListener(System.Net.IPAddress.Loopback, port);
        l.Start();
        l.Stop();
        return false; // was free
    }
    catch { return true; } // port in use
}

// ── Legacy single-VNC mode (for direct API use / backwards compat) ───────────
var legacyVncPort  = int.Parse(config["Vnc:Port"] ?? "5900");
var legacyAwaitSignal = config.GetValue<bool>("Vnc:AwaitSignal");
var legacyVnc      = new VncClient(vncHost, legacyVncPort, vncPassword);
var legacyLock     = new SemaphoreSlim(1, 1);

async Task LegacyConnectIfNeededAsync(CancellationToken ct)
{
    await legacyLock.WaitAsync(ct);
    try
    {
        if (legacyVnc.IsConnected) return;
        await legacyVnc.ConnectAsync(ct);
        Console.WriteLine("VNC client ready.");
    }
    finally { legacyLock.Release(); }
}

app.Lifetime.ApplicationStarted.Register(() =>
{
    if (legacyAwaitSignal)
    {
        Console.WriteLine("AwaitSignal=true. Waiting for POST /signal or POST /session/{id}/signal.");
        return;
    }
    _ = Task.Run(async () =>
    {
        try { await LegacyConnectIfNeededAsync(app.Lifetime.ApplicationStopping); }
        catch (Exception ex)
        {
            Console.Error.WriteLine($"VNC connect failed: {ex.Message}");
            await app.StopAsync();
        }
    });
});

app.Lifetime.ApplicationStopping.Register(() =>
{
    _ = legacyVnc.DisposeAsync();
    foreach (var s in sessions.Values)
        _ = s.Vnc?.DisposeAsync();
});

// ── Session endpoints ────────────────────────────────────────────────────────

// GET /session — allocate a session and return the tunnel port
app.MapGet("/session", () =>
{
    var port = TryAllocatePort();
    if (port is null)
        return Results.Json(new { error = "No ports available. Try again later." }, statusCode: 503);

    var id = Guid.NewGuid().ToString("N")[..12];
    var session = new DemoSession(id, port.Value, DateTime.UtcNow);
    sessions[id] = session;
    usedPorts[port.Value] = id;

    Console.WriteLine($"Session {id} created, port {port}.");
    return Results.Ok(new { sessionId = id, tunnelPort = port });
});

// POST /session/{id}/signal — connect VNC for this session, run demo
app.MapPost("/session/{id}/signal", async (string id, CancellationToken ct) =>
{
    if (!sessions.TryGetValue(id, out var session))
        return Results.NotFound(new { error = "Session not found or expired." });

    await session.Lock.WaitAsync(ct);
    try
    {
        if (session.Vnc?.IsConnected == true)
            return Results.Ok(new { connected = true, sessionId = id });

        var vnc = new VncClient(vncHost, session.Port, vncPassword);
        await vnc.ConnectAsync(ct);
        session.Vnc = vnc;
        Console.WriteLine($"Session {id} VNC connected on port {session.Port}.");

        // Run demo: move mouse around to prove remote control
        _ = Task.Run(async () => await RunDemoSequenceAsync(vnc, id), CancellationToken.None);

        return Results.Ok(new { connected = true, sessionId = id });
    }
    catch (OperationCanceledException)
    {
        return Results.StatusCode(StatusCodes.Status503ServiceUnavailable);
    }
    catch (Exception ex)
    {
        return Results.Json(new { error = $"Failed to connect to VNC: {ex.Message}" }, statusCode: 502);
    }
    finally { session.Lock.Release(); }
});

// GET /session/{id}/status
app.MapGet("/session/{id}/status", (string id) =>
{
    if (!sessions.TryGetValue(id, out var session))
        return Results.NotFound(new { error = "Session not found or expired." });

    return Results.Ok(new
    {
        sessionId = id,
        connected = session.Vnc?.IsConnected == true,
        tunnelPort = session.Port,
        age = (int)(DateTime.UtcNow - session.CreatedAt).TotalSeconds
    });
});

// DELETE /session/{id} — clean up early
app.MapDelete("/session/{id}", (string id) =>
{
    if (sessions.TryRemove(id, out var session))
    {
        usedPorts.TryRemove(session.Port, out _);
        _ = session.Vnc?.DisposeAsync();
        Console.WriteLine($"Session {id} deleted, port {session.Port} freed.");
        return Results.Ok(new { deleted = true });
    }
    return Results.NotFound(new { error = "Session not found." });
});

// ── Demo sequence ────────────────────────────────────────────────────────────
async Task RunDemoSequenceAsync(VncClient vnc, string sessionId)
{
    try
    {
        await Task.Delay(500);
        var moves = new (ushort x, ushort y)[]
        {
            (400, 300), (700, 200), (200, 400), (600, 500),
            (100, 100), (900, 600), (500, 350)
        };
        foreach (var (x, y) in moves)
        {
            if (!vnc.IsConnected) break;
            vnc.SendPointerEvent(x, y);
            await Task.Delay(600);
        }
        Console.WriteLine($"Session {sessionId} demo complete — disconnecting VNC.");
    }
    catch (Exception ex)
    {
        Console.WriteLine($"Session {sessionId} demo error: {ex.Message}");
    }
    finally
    {
        // Always disconnect after demo — session port stays reserved until client calls DELETE
        await vnc.DisposeAsync();
        if (sessions.TryGetValue(sessionId, out var s))
            s.Vnc = null;
        Console.WriteLine($"Session {sessionId} VNC disconnected.");
    }
}

// ── Session-scoped VNC control ───────────────────────────────────────────────
app.MapPost("/session/{id}/mouse/move", (string id, MouseMoveRequest req) =>
{
    if (!sessions.TryGetValue(id, out var session) || session.Vnc?.IsConnected != true)
        return Results.Json(new { error = "Session not connected" }, statusCode: 503);
    session.Vnc.SendPointerEvent((ushort)req.X, (ushort)req.Y);
    return Results.Ok(new { x = req.X, y = req.Y });
});

app.MapPost("/session/{id}/mouse/click", (string id, MouseClickRequest req) =>
{
    if (!sessions.TryGetValue(id, out var session) || session.Vnc?.IsConnected != true)
        return Results.Json(new { error = "Session not connected" }, statusCode: 503);
    byte mask = req.Button switch { "middle" => 2, "right" => 4, _ => 1 };
    session.Vnc.SendPointerEvent((ushort)req.X, (ushort)req.Y, mask);
    session.Vnc.SendPointerEvent((ushort)req.X, (ushort)req.Y, 0);
    return Results.Ok(new { x = req.X, y = req.Y, button = req.Button ?? "left" });
});

app.MapGet("/session/{id}/screenshot", async (string id, CancellationToken ct) =>
{
    if (!sessions.TryGetValue(id, out var session) || session.Vnc?.IsConnected != true)
        return Results.Json(new { error = "Session not connected" }, statusCode: 503);
    using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct);
    cts.CancelAfter(TimeSpan.FromSeconds(5));
    var bmp = await session.Vnc.RequestFrameAsync(cts.Token);
    return Results.Bytes(bmp, "image/bmp", "screenshot.bmp");
});

// ── Legacy single-VNC endpoints (backwards compat) ──────────────────────────
app.MapGet("/status", () =>
{
    if (!legacyVnc.IsConnected)
        return Results.Json(new { connected = false, awaitingSignal = legacyAwaitSignal }, statusCode: 503);
    return Results.Ok(new { connected = true, framebuffer = new { width = legacyVnc.FramebufferWidth, height = legacyVnc.FramebufferHeight } });
});

app.MapPost("/signal", async (CancellationToken ct) =>
{
    try
    {
        await LegacyConnectIfNeededAsync(ct);
        return Results.Ok(new { connected = true });
    }
    catch (OperationCanceledException) { return Results.StatusCode(503); }
    catch (Exception ex) { return Results.Json(new { error = $"Failed to connect to VNC server: {ex.Message}" }, statusCode: 502); }
});

app.MapPost("/mouse/move", (MouseMoveRequest req) =>
{
    if (!legacyVnc.IsConnected) return Results.Json(new { error = "VNC not connected" }, statusCode: 503);
    legacyVnc.SendPointerEvent((ushort)req.X, (ushort)req.Y);
    return Results.Ok(new { x = req.X, y = req.Y });
});

app.MapPost("/mouse/click", (MouseClickRequest req) =>
{
    if (!legacyVnc.IsConnected) return Results.Json(new { error = "VNC not connected" }, statusCode: 503);
    byte mask = req.Button switch { "middle" => 2, "right" => 4, _ => 1 };
    legacyVnc.SendPointerEvent((ushort)req.X, (ushort)req.Y, mask);
    legacyVnc.SendPointerEvent((ushort)req.X, (ushort)req.Y, 0);
    return Results.Ok(new { x = req.X, y = req.Y, button = req.Button ?? "left" });
});

app.MapPost("/keyboard", (KeyboardRequest req) =>
{
    if (!legacyVnc.IsConnected) return Results.Json(new { error = "VNC not connected" }, statusCode: 503);
    if (req.Down is null) { legacyVnc.SendKeyEvent(req.Keysym, true); legacyVnc.SendKeyEvent(req.Keysym, false); }
    else legacyVnc.SendKeyEvent(req.Keysym, req.Down.Value);
    return Results.Ok(new { keysym = req.Keysym });
});

app.MapPost("/keyboard/type", (TypeTextRequest req) =>
{
    if (!legacyVnc.IsConnected) return Results.Json(new { error = "VNC not connected" }, statusCode: 503);
    foreach (char c in req.Text ?? "") { legacyVnc.SendKeyEvent(c, true); legacyVnc.SendKeyEvent(c, false); }
    return Results.Ok(new { typed = req.Text });
});

app.MapGet("/screenshot", async (CancellationToken ct) =>
{
    if (!legacyVnc.IsConnected) return Results.Json(new { error = "VNC not connected" }, statusCode: 503);
    using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct);
    cts.CancelAfter(TimeSpan.FromSeconds(5));
    var bmp = await legacyVnc.RequestFrameAsync(cts.Token);
    return Results.Bytes(bmp, "image/bmp", "screenshot.bmp");
});

app.MapGet("/health", () => Results.Ok(new { status = "ok" }));

// ── Serve web app ────────────────────────────────────────────────────────────
var webDistPath = Path.GetFullPath(Path.Combine(app.Environment.ContentRootPath, "..", "..", "web", "dist"));
if (Directory.Exists(webDistPath))
{
    app.UseStaticFiles(new StaticFileOptions
    {
        FileProvider = new PhysicalFileProvider(webDistPath),
        RequestPath = ""
    });
    app.MapFallbackToFile("index.html", new StaticFileOptions
    {
        FileProvider = new PhysicalFileProvider(webDistPath)
    });
}

// ── Install scripts ──────────────────────────────────────────────────────────
app.MapGet("/install-linux.sh", (HttpContext ctx) =>
{
    var scriptPath = FindScript(app.Environment.ContentRootPath, "install-linux.sh");
    if (scriptPath is null) return Results.NotFound("Install script not found");
    var script = File.ReadAllText(scriptPath).Replace("__RAILRIP_SERVER__", $"{ctx.Request.Scheme}://{ctx.Request.Host}");
    return Results.Content(script, "text/x-shellscript");
});

app.MapGet("/install-windows.ps1", (HttpContext ctx) =>
{
    var scriptPath = FindScript(app.Environment.ContentRootPath, "install-windows.ps1");
    if (scriptPath is null) return Results.NotFound("Install script not found");
    var script = File.ReadAllText(scriptPath).Replace("__RAILRIP_SERVER__", $"{ctx.Request.Scheme}://{ctx.Request.Host}");
    return Results.Content(script, "text/plain");
});

string? FindScript(string contentRoot, string name) =>
    new[]
    {
        Path.Combine(contentRoot, name),
        Path.Combine(contentRoot, "..", "..", "web", "scripts", name),
    }.FirstOrDefault(File.Exists);

app.Run();

record MouseMoveRequest(int X, int Y);
record MouseClickRequest(int X, int Y, string? Button = "left");
record KeyboardRequest(uint Keysym, bool? Down = null);
record TypeTextRequest(string? Text);

class DemoSession(string Id, int Port, DateTime CreatedAt)
{
    public string Id { get; } = Id;
    public int Port { get; } = Port;
    public DateTime CreatedAt { get; } = CreatedAt;
    public VncClient? Vnc { get; set; }
    public SemaphoreSlim Lock { get; } = new(1, 1);
}

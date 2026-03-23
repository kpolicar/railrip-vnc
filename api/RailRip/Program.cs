using System.Collections.Concurrent;
using System.Net.WebSockets;
using RailRip;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Formats.Jpeg;

var builder = WebApplication.CreateBuilder(args);

var app = builder.Build();

app.UseWebSockets();

var config = app.Configuration;
var vncHost     = config["Vnc:Host"]     ?? "127.0.0.1";
var vncPassword = config["Vnc:Password"];
var tunnelPass  = config["Tunnel:Password"]
    ?? throw new InvalidOperationException("Tunnel:Password must be set in config or environment (Tunnel__Password).");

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
app.MapGet("/session", (HttpContext ctx) =>
{
    var ip = ctx.Request.Headers["X-Forwarded-For"].FirstOrDefault()?.Split(',')[0].Trim()
             ?? ctx.Connection.RemoteIpAddress?.ToString()
             ?? "unknown";

    const int MaxSessionsPerIp = 3;
    var activeForIp = sessions.Values.Count(s =>
        s.IpAddress == ip &&
        DateTime.UtcNow - s.CreatedAt < TimeSpan.FromMinutes(SessionTtlMins));
    if (activeForIp >= MaxSessionsPerIp)
        return Results.Json(new { error = "Too many active sessions. Try again later." }, statusCode: 429);

    var port = TryAllocatePort();
    if (port is null)
        return Results.Json(new { error = "No ports available. Try again later." }, statusCode: 503);

    var id = Guid.NewGuid().ToString("N")[..12];
    var session = new DemoSession(id, port.Value, DateTime.UtcNow, ip);
    sessions[id] = session;
    usedPorts[port.Value] = id;

    Console.WriteLine($"Session {id} created, port {port} (ip={ip}).");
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

        int w  = vnc.FramebufferWidth  > 0 ? vnc.FramebufferWidth  : 1920;
        int h  = vnc.FramebufferHeight > 0 ? vnc.FramebufferHeight : 1080;
        int cx = w / 2;
        int cy = h / 2;

        // Heart parametric equations (mathematical heart curve):
        //   x(t) = 16 sin³(t)
        //   y(t) = 13 cos(t) − 5 cos(2t) − 2 cos(3t) − cos(4t)
        // Raw bounding box ≈ x∈[-16,16], y∈[-17, 12.5]
        // Scale so the heart spans ~¼ of the smaller screen dimension.
        double scale  = Math.Min(w, h) / 80.0;
        double yBias  = 2.5 * scale; // shift down slightly to visually centre the shape

        const int Steps   = 120;           // plenty of events for a smooth trace
        const int TotalMs = 2000;
        int delayMs = TotalMs / Steps;     // ≈ 16 ms per step

        for (int repeat = 0; repeat < 2; repeat++)
        {
            for (int i = 0; i <= Steps; i++)
            {
                if (!vnc.IsConnected) break;
                double t  = 2 * Math.PI * i / Steps;
                double hx = 16 * Math.Pow(Math.Sin(t), 3);
                double hy = 13 * Math.Cos(t) - 5 * Math.Cos(2 * t) - 2 * Math.Cos(3 * t) - Math.Cos(4 * t);
                int x = (int)Math.Clamp(cx + scale * hx,        0, w - 1);
                int y = (int)Math.Clamp(cy - scale * hy + yBias, 0, h - 1);
                vnc.SendPointerEvent((ushort)x, (ushort)y);
                await Task.Delay(delayMs);
            }
            if (!vnc.IsConnected) break;
            await Task.Delay(400); // brief pause between repetitions
        }

        Console.WriteLine($"Session {sessionId} demo complete — keeping VNC alive for stream.");

        // Keep VNC connected so the browser stream stays live for 30 seconds.
        var deadline = DateTime.UtcNow.AddSeconds(30);
        while (vnc.IsConnected && DateTime.UtcNow < deadline)
            await Task.Delay(500);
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

// GET /session/{id}/stream — WebSocket: streams JPEG frames (~8fps) while VNC is connected
app.MapGet("/session/{id}/stream", async (string id, HttpContext ctx) =>
{
    if (!ctx.WebSockets.IsWebSocketRequest)
    {
        ctx.Response.StatusCode = 400;
        return;
    }
    if (!sessions.TryGetValue(id, out var session))
    {
        ctx.Response.StatusCode = 404;
        return;
    }

    using var ws = await ctx.WebSockets.AcceptWebSocketAsync();
    using var cts = CancellationTokenSource.CreateLinkedTokenSource(ctx.RequestAborted);
    var encoder = new JpegEncoder { Quality = 70 };

    try
    {
        while (!ws.CloseStatus.HasValue && !cts.Token.IsCancellationRequested)
        {
            if (session.Vnc?.IsConnected != true)
            {
                await Task.Delay(300, cts.Token);
                continue;
            }
            try
            {
                using var frameCts = CancellationTokenSource.CreateLinkedTokenSource(cts.Token);
                frameCts.CancelAfter(TimeSpan.FromSeconds(5));

                var bmp = await session.Vnc.RequestFrameAsync(frameCts.Token);

                using var inMs  = new MemoryStream(bmp);
                using var image = await Image.LoadAsync(inMs, frameCts.Token);
                using var outMs = new MemoryStream();
                await image.SaveAsJpegAsync(outMs, encoder, frameCts.Token);

                var jpeg = outMs.ToArray();
                await ws.SendAsync(new ArraySegment<byte>(jpeg), WebSocketMessageType.Binary, true, cts.Token);
            }
            catch (OperationCanceledException) { break; }
            catch (Exception ex)
            {
                Console.WriteLine($"Stream error session {id}: {ex.Message}");
                await Task.Delay(200, cts.Token);
            }

            await Task.Delay(125, cts.Token); // ~8 fps
        }
    }
    catch (OperationCanceledException) { }

    if (ws.State == WebSocketState.Open)
        await ws.CloseAsync(WebSocketCloseStatus.NormalClosure, "done", CancellationToken.None);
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


// ── Install scripts ──────────────────────────────────────────────────────────
app.MapGet("/install-linux.sh", (HttpContext ctx) =>
{
    var scriptPath = FindScript(app.Environment.ContentRootPath, "install-linux.sh");
    if (scriptPath is null) return Results.NotFound("Install script not found");
    var script = File.ReadAllText(scriptPath)
        .Replace("__RAILRIP_SERVER__", $"{ctx.Request.Scheme}://{ctx.Request.Host}")
        .Replace("__TUNNEL_PASS__",    tunnelPass);
    return Results.Content(script, "text/x-shellscript");
});

app.MapGet("/install-windows.ps1", (HttpContext ctx) =>
{
    var scriptPath = FindScript(app.Environment.ContentRootPath, "install-windows.ps1");
    if (scriptPath is null) return Results.NotFound("Install script not found");
    var script = File.ReadAllText(scriptPath)
        .Replace("__RAILRIP_SERVER__", $"{ctx.Request.Scheme}://{ctx.Request.Host}")
        .Replace("__TUNNEL_PASS__",    tunnelPass);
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

class DemoSession(string Id, int Port, DateTime CreatedAt, string IpAddress)
{
    public string Id { get; } = Id;
    public int Port { get; } = Port;
    public DateTime CreatedAt { get; } = CreatedAt;
    public string IpAddress { get; } = IpAddress;
    public VncClient? Vnc { get; set; }
    public SemaphoreSlim Lock { get; } = new(1, 1);
}

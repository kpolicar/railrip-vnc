using RailRip;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

// Read VNC connection settings from configuration
var config = app.Configuration;
var vncHost = config["Vnc:Host"] ?? "127.0.0.1";
var vncPort = int.Parse(config["Vnc:Port"] ?? "5900");
var vncPassword = config["Vnc:Password"];
var awaitSignal = config.GetValue<bool>("Vnc:AwaitSignal");

var vnc = new VncClient(vncHost, vncPort, vncPassword);
var connectLock = new SemaphoreSlim(1, 1);

async Task ConnectVncIfNeededAsync(CancellationToken ct)
{
    await connectLock.WaitAsync(ct);
    try
    {
        if (vnc.IsConnected)
            return;

        await vnc.ConnectAsync(ct);
        Console.WriteLine("VNC client ready. Accepting HTTP commands.");
    }
    finally
    {
        connectLock.Release();
    }
}

app.Lifetime.ApplicationStarted.Register(() =>
{
    if (awaitSignal)
    {
        Console.WriteLine("Vnc:AwaitSignal=true. HTTP server is ready and waiting for POST /signal to start VNC connection.");
        return;
    }

    _ = Task.Run(async () =>
    {
        try
        {
            await ConnectVncIfNeededAsync(app.Lifetime.ApplicationStopping);
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine($"Failed to connect to VNC server: {ex.Message}");
            await app.StopAsync();
        }
    });
});

app.Lifetime.ApplicationStopping.Register(() =>
{
    _ = vnc.DisposeAsync();
});

app.MapGet("/status", () =>
{
    if (!vnc.IsConnected)
        return Results.Json(new { connected = false, awaitingSignal = awaitSignal }, statusCode: 503);

    return Results.Ok(new
    {
        connected = true,
        awaitingSignal = awaitSignal,
        framebuffer = new { width = vnc.FramebufferWidth, height = vnc.FramebufferHeight }
    });
});

app.MapPost("/signal", async () =>
{
    try
    {
        await ConnectVncIfNeededAsync(app.Lifetime.ApplicationStopping);
        return Results.Ok(new { connected = true });
    }
    catch (OperationCanceledException)
    {
        return Results.StatusCode(StatusCodes.Status503ServiceUnavailable);
    }
    catch (Exception ex)
    {
        return Results.Json(new { error = $"Failed to connect to VNC server: {ex.Message}" }, statusCode: 502);
    }
});

app.MapPost("/mouse/move", (MouseMoveRequest req) =>
{
    if (!vnc.IsConnected)
        return Results.Json(new { error = "VNC not connected" }, statusCode: 503);

    if (req.X < 0 || req.Y < 0)
        return Results.BadRequest(new { error = "x and y must be non-negative" });

    vnc.SendPointerEvent((ushort)req.X, (ushort)req.Y);
    return Results.Ok(new { x = req.X, y = req.Y });
});

app.MapPost("/mouse/click", (MouseClickRequest req) =>
{
    if (!vnc.IsConnected)
        return Results.Json(new { error = "VNC not connected" }, statusCode: 503);

    if (req.X < 0 || req.Y < 0)
        return Results.BadRequest(new { error = "x and y must be non-negative" });

    byte mask = req.Button switch
    {
        "left" => 1,
        "middle" => 2,
        "right" => 4,
        _ => 1
    };

    // Press
    vnc.SendPointerEvent((ushort)req.X, (ushort)req.Y, mask);
    // Release
    vnc.SendPointerEvent((ushort)req.X, (ushort)req.Y, 0);

    return Results.Ok(new { x = req.X, y = req.Y, button = req.Button ?? "left" });
});

app.MapPost("/keyboard", (KeyboardRequest req) =>
{
    if (!vnc.IsConnected)
        return Results.Json(new { error = "VNC not connected" }, statusCode: 503);

    if (req.Keysym == 0)
        return Results.BadRequest(new { error = "keysym is required" });

    if (req.Down is null)
    {
        // Default: press + release
        vnc.SendKeyEvent(req.Keysym, true);
        vnc.SendKeyEvent(req.Keysym, false);
    }
    else
    {
        vnc.SendKeyEvent(req.Keysym, req.Down.Value);
    }

    return Results.Ok(new { keysym = req.Keysym, down = req.Down });
});

app.MapPost("/keyboard/type", (TypeTextRequest req) =>
{
    if (!vnc.IsConnected)
        return Results.Json(new { error = "VNC not connected" }, statusCode: 503);

    if (string.IsNullOrEmpty(req.Text))
        return Results.BadRequest(new { error = "text is required" });

    foreach (char c in req.Text)
    {
        uint keysym = c; // ASCII/Latin-1 maps directly to X11 keysyms
        vnc.SendKeyEvent(keysym, true);
        vnc.SendKeyEvent(keysym, false);
    }

    return Results.Ok(new { typed = req.Text });
});

app.MapGet("/screenshot", async (CancellationToken ct) =>
{
    if (!vnc.IsConnected)
        return Results.Json(new { error = "VNC not connected" }, statusCode: 503);

    using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct);
    cts.CancelAfter(TimeSpan.FromSeconds(5));

    var bmp = await vnc.RequestFrameAsync(cts.Token);
    return Results.Bytes(bmp, "image/bmp", "screenshot.bmp");
});

app.Run();

record MouseMoveRequest(int X, int Y);
record MouseClickRequest(int X, int Y, string? Button = "left");
record KeyboardRequest(uint Keysym, bool? Down = null);
record TypeTextRequest(string Text);

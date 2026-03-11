using RailRip;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

// Read VNC connection settings from configuration
var config = app.Configuration;
var vncHost = config["Vnc:Host"] ?? "localhost";
var vncPort = int.Parse(config["Vnc:Port"] ?? "5900");
var vncPassword = config["Vnc:Password"];

var vnc = new VncClient(vncHost, vncPort, vncPassword);

app.Lifetime.ApplicationStarted.Register(() =>
{
    _ = Task.Run(async () =>
    {
        try
        {
            await vnc.ConnectAsync(app.Lifetime.ApplicationStopping);
            Console.WriteLine("VNC client ready. Accepting HTTP commands.");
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
        return Results.Json(new { connected = false }, statusCode: 503);

    return Results.Ok(new
    {
        connected = true,
        framebuffer = new { width = vnc.FramebufferWidth, height = vnc.FramebufferHeight }
    });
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

app.Run();

record MouseMoveRequest(int X, int Y);
record MouseClickRequest(int X, int Y, string? Button = "left");

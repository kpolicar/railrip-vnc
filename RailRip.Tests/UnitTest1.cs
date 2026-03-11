using System.Buffers.Binary;
using DotNet.Testcontainers.Builders;
using DotNet.Testcontainers.Containers;
using DotNet.Testcontainers.Images;
using Xunit.Abstractions;

namespace RailRip.Tests;

/// <summary>
/// Integration tests that spin up a real TightVNC server in Docker,
/// connect with our headless VNC client, send pointer events, and
/// verify the cursor position changed using xdotool inside the container.
/// </summary>
public class VncMouseControlTests : IAsyncLifetime
{
    private readonly ITestOutputHelper _output;
    private IFutureDockerImage _image = null!;
    private IContainer _container = null!;
    private ushort _vncPort;

    private const string VncPassword = "test";

    public VncMouseControlTests(ITestOutputHelper output) => _output = output;

    public async Task InitializeAsync()
    {
        var dockerfilePath = Path.Combine(
            AppContext.BaseDirectory, "..", "..", "..", "docker");

        _image = new ImageFromDockerfileBuilder()
            .WithDockerfileDirectory(dockerfilePath)
            .WithDockerfile("Dockerfile.vnc")
            .WithName("railrip-vnc-test")
            .WithImageBuildPolicy(PullPolicy.Missing)
            .Build();

        await _image.CreateAsync();

        _container = new ContainerBuilder()
            .WithImage(_image)
            .WithPortBinding(5900, true) // random host port -> 5900 in container
            .WithWaitStrategy(
                Wait.ForUnixContainer()
                    .UntilPortIsAvailable(5900))
            .Build();

        await _container.StartAsync();

        _vncPort = _container.GetMappedPublicPort(5900);
        _output.WriteLine($"TightVNC container started on port {_vncPort}");

        // Give VNC server a moment to fully initialize
        await Task.Delay(1000);
    }

    public async Task DisposeAsync()
    {
        await _container.StopAsync();
        await _container.DisposeAsync();
        await _image.DisposeAsync();
    }

    [Fact]
    public async Task MovePointer_UpdatesCursorPosition()
    {
        // Arrange
        await using var vnc = new VncClient("localhost", _vncPort, VncPassword);
        await vnc.ConnectAsync();

        Assert.True(vnc.IsConnected);
        Assert.True(vnc.FramebufferWidth > 0);
        Assert.True(vnc.FramebufferHeight > 0);
        _output.WriteLine($"Framebuffer: {vnc.FramebufferWidth}x{vnc.FramebufferHeight}");

        // Act — move mouse to (200, 300)
        vnc.SendPointerEvent(200, 300);

        // Give the server time to process the event
        await Task.Delay(500);

        // Assert — query cursor position inside the container with xdotool
        var result = await _container.ExecAsync(
            ["env", "DISPLAY=:0", "xdotool", "getmouselocation", "--shell"]);
        var stdout = result.Stdout;
        _output.WriteLine($"xdotool output: {stdout}");

        var pos = ParseMouseLocation(stdout);
        Assert.Equal(200, pos.X);
        Assert.Equal(300, pos.Y);
    }

    [Fact]
    public async Task MovePointer_MultiplePositions_TracksCorrectly()
    {
        await using var vnc = new VncClient("localhost", _vncPort, VncPassword);
        await vnc.ConnectAsync();

        var positions = new (ushort X, ushort Y)[]
        {
            (0, 0),
            (100, 100),
            (512, 384),
            (1023, 767),
        };

        foreach (var (x, y) in positions)
        {
            vnc.SendPointerEvent(x, y);
            await Task.Delay(300);

            var result = await _container.ExecAsync(
                ["env", "DISPLAY=:0", "xdotool", "getmouselocation", "--shell"]);
            var pos = ParseMouseLocation(result.Stdout);

            _output.WriteLine($"Sent ({x},{y}) → got ({pos.X},{pos.Y})");
            Assert.Equal(x, pos.X);
            Assert.Equal(y, pos.Y);
        }
    }

    [Fact]
    public async Task Click_SendsPressAndRelease()
    {
        // This test verifies that sending a click (press+release) doesn't crash
        // and the cursor ends up at the expected position.
        await using var vnc = new VncClient("localhost", _vncPort, VncPassword);
        await vnc.ConnectAsync();

        // Send left click at (400, 400)
        vnc.SendPointerEvent(400, 400, buttonMask: 1);
        vnc.SendPointerEvent(400, 400, buttonMask: 0);
        await Task.Delay(300);

        var result = await _container.ExecAsync(
            ["env", "DISPLAY=:0", "xdotool", "getmouselocation", "--shell"]);
        var pos = ParseMouseLocation(result.Stdout);
        Assert.Equal(400, pos.X);
        Assert.Equal(400, pos.Y);
    }

    [Fact]
    public async Task FramebufferDimensions_Match1024x768()
    {
        await using var vnc = new VncClient("localhost", _vncPort, VncPassword);
        await vnc.ConnectAsync();

        // Our Dockerfile sets -geometry 1024x768
        Assert.Equal(1024, vnc.FramebufferWidth);
        Assert.Equal(768, vnc.FramebufferHeight);
    }

    [Fact]
    public async Task SendKeyEvent_KeysReceivedByXServer()
    {
        await using var vnc = new VncClient("localhost", _vncPort, VncPassword);
        await vnc.ConnectAsync();

        // Start xev on the root window to capture all X11 events
        await _container.ExecAsync(
            ["sh", "-c", "DISPLAY=:0 xev -root > /tmp/xev.log 2>&1 &"]);
        await Task.Delay(500);

        // Send 'a' key press + release
        vnc.SendKeyEvent(0x61, down: true);
        vnc.SendKeyEvent(0x61, down: false);

        // Send Enter key
        vnc.SendKeyEvent(0xff0d, down: true);
        vnc.SendKeyEvent(0xff0d, down: false);

        await Task.Delay(500);

        // Read xev output and verify the X server received the key events
        var result = await _container.ExecAsync(["cat", "/tmp/xev.log"]);
        var log = result.Stdout;
        _output.WriteLine($"xev log:\n{log}");

        Assert.Contains("KeyPress", log);
        Assert.Contains("KeyRelease", log);
        Assert.Contains("keysym 0x61", log);    // 'a'
        Assert.Contains("keysym 0xff0d", log);  // Return
    }

    [Fact]
    public async Task SendKeyEvent_SpecialKeysReceivedByXServer()
    {
        await using var vnc = new VncClient("localhost", _vncPort, VncPassword);
        await vnc.ConnectAsync();

        // Start xev on the root window
        await _container.ExecAsync(
            ["sh", "-c", "DISPLAY=:0 xev -root > /tmp/xev_special.log 2>&1 &"]);
        await Task.Delay(500);

        // Send modifier and special keys
        uint[] keysyms = [0xffe1, 0xffe3, 0xffe9, 0xff09, 0xff1b]; // Shift, Ctrl, Alt, Tab, Escape
        foreach (var keysym in keysyms)
        {
            vnc.SendKeyEvent(keysym, down: true);
            vnc.SendKeyEvent(keysym, down: false);
        }

        await Task.Delay(500);

        var result = await _container.ExecAsync(["cat", "/tmp/xev_special.log"]);
        var log = result.Stdout;
        _output.WriteLine($"xev log:\n{log}");

        // Verify each keysym was received by the X server
        foreach (var keysym in keysyms)
        {
            Assert.Contains($"keysym 0x{keysym:x}", log);
        }
    }

    [Fact]
    public async Task SendKeyEvent_PressAndReleasePaired()
    {
        await using var vnc = new VncClient("localhost", _vncPort, VncPassword);
        await vnc.ConnectAsync();

        await _container.ExecAsync(
            ["sh", "-c", "DISPLAY=:0 xev -root > /tmp/xev_pair.log 2>&1 &"]);
        await Task.Delay(500);

        // Send a single key press then release
        vnc.SendKeyEvent(0x62, down: true);  // 'b' press
        vnc.SendKeyEvent(0x62, down: false); // 'b' release

        await Task.Delay(500);

        var result = await _container.ExecAsync(["cat", "/tmp/xev_pair.log"]);
        var log = result.Stdout;
        _output.WriteLine($"xev log:\n{log}");

        // Count KeyPress and KeyRelease events for keysym 0x62
        var lines = log.Split('\n');
        int pressCount = lines.Count(l => l.Contains("KeyPress"));
        int releaseCount = lines.Count(l => l.Contains("KeyRelease"));

        Assert.True(pressCount >= 1, $"Expected at least 1 KeyPress, got {pressCount}");
        Assert.True(releaseCount >= 1, $"Expected at least 1 KeyRelease, got {releaseCount}");
        Assert.Equal(pressCount, releaseCount);
    }

    [Fact]
    public async Task RequestFrame_ReturnsValidBmp()
    {
        await using var vnc = new VncClient("localhost", _vncPort, VncPassword);
        await vnc.ConnectAsync();

        await Task.Delay(500);

        using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(5));
        var bmpData = await vnc.RequestFrameAsync(cts.Token);

        // Verify BMP magic bytes
        Assert.True(bmpData.Length > 54);
        Assert.Equal((byte)'B', bmpData[0]);
        Assert.Equal((byte)'M', bmpData[1]);

        // Verify dimensions in BITMAPINFOHEADER
        int bmpWidth = BinaryPrimitives.ReadInt32LittleEndian(bmpData.AsSpan(18, 4));
        int bmpHeight = BinaryPrimitives.ReadInt32LittleEndian(bmpData.AsSpan(22, 4));
        Assert.Equal(1024, bmpWidth);
        Assert.Equal(-768, bmpHeight); // negative = top-down

        // Verify total size: 54-byte header + 1024*768*4 pixel data
        int expectedPixelData = 1024 * 768 * 4;
        Assert.Equal(54 + expectedPixelData, bmpData.Length);
    }

    [Fact]
    public async Task RequestFrame_MultipleRequests_AllSucceed()
    {
        await using var vnc = new VncClient("localhost", _vncPort, VncPassword);
        await vnc.ConnectAsync();

        await Task.Delay(500);

        for (int i = 0; i < 3; i++)
        {
            using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(5));
            var bmpData = await vnc.RequestFrameAsync(cts.Token);

            Assert.Equal((byte)'B', bmpData[0]);
            Assert.Equal((byte)'M', bmpData[1]);
            Assert.Equal(54 + 1024 * 768 * 4, bmpData.Length);
        }
    }

    private static (int X, int Y) ParseMouseLocation(string output)
    {
        // xdotool --shell output format:
        // X=200
        // Y=300
        // SCREEN=0
        // WINDOW=12345
        int x = 0, y = 0;
        foreach (var line in output.Split('\n', StringSplitOptions.RemoveEmptyEntries))
        {
            if (line.StartsWith("X="))
                x = int.Parse(line[2..]);
            else if (line.StartsWith("Y="))
                y = int.Parse(line[2..]);
        }
        return (x, y);
    }
}

public class VncBmpTests
{
    [Fact]
    public void FramebufferToBmp_ProducesValidHeader()
    {
        int width = 4;
        int height = 3;
        var pixels = new byte[width * height * 4];
        pixels[0] = 255; // set first pixel blue channel

        var bmp = VncClient.FramebufferToBmp(width, height, pixels);

        Assert.Equal((byte)'B', bmp[0]);
        Assert.Equal((byte)'M', bmp[1]);
        Assert.Equal(54 + pixels.Length, bmp.Length);

        int bmpWidth = BinaryPrimitives.ReadInt32LittleEndian(bmp.AsSpan(18, 4));
        int bmpHeight = BinaryPrimitives.ReadInt32LittleEndian(bmp.AsSpan(22, 4));
        Assert.Equal(width, bmpWidth);
        Assert.Equal(-height, bmpHeight); // negative = top-down

        // Verify pixel data was copied
        Assert.Equal(255, bmp[54]);
    }

    [Fact]
    public void FramebufferToBmp_CorrectFileSize()
    {
        int width = 100;
        int height = 50;
        var pixels = new byte[width * height * 4];

        var bmp = VncClient.FramebufferToBmp(width, height, pixels);

        int reportedFileSize = BinaryPrimitives.ReadInt32LittleEndian(bmp.AsSpan(2, 4));
        Assert.Equal(bmp.Length, reportedFileSize);
    }
}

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

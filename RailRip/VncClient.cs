using System.Buffers.Binary;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Text;

namespace RailRip;

public sealed class VncClient : IAsyncDisposable
{
    private readonly string _host;
    private readonly int _port;
    private readonly string? _password;
    private TcpClient? _tcp;
    private NetworkStream? _stream;
    private readonly Lock _writeLock = new();
    private ushort _framebufferWidth;
    private ushort _framebufferHeight;
    private bool _connected;
    private CancellationTokenSource? _readCts;
    private Task? _readTask;

    public ushort FramebufferWidth => _framebufferWidth;
    public ushort FramebufferHeight => _framebufferHeight;
    public bool IsConnected => _connected;

    public VncClient(string host, int port = 5900, string? password = null)
    {
        _host = host;
        _port = port;
        _password = password;
    }

    public async Task ConnectAsync(CancellationToken ct = default)
    {
        _tcp = new TcpClient();
        await _tcp.ConnectAsync(_host, _port, ct);
        _stream = _tcp.GetStream();

        await HandshakeVersionAsync(ct);
        await HandshakeSecurityAsync(ct);
        await ClientInitAsync(ct);

        _connected = true;

        // Start background reader to consume server messages (frame updates, etc.)
        _readCts = CancellationTokenSource.CreateLinkedTokenSource(ct);
        _readTask = Task.Run(() => ReadLoopAsync(_readCts.Token), _readCts.Token);

        // Prime the server's per-connection pointer state.
        // Some VNC servers (e.g. x11vnc) initialise the tracked cursor position
        // to (0, 0) for each new connection.  If the first PointerEvent sent by
        // the client is also (0, 0) the server treats it as a no-op and skips
        // the actual cursor warp.  Sending one harmless event at (1, 1) breaks
        // this tie so that a subsequent SendPointerEvent(0, 0) is honoured.
        Span<byte> prime = stackalloc byte[6];
        prime[0] = 5; // PointerEvent
        prime[1] = 0; // no buttons pressed
        BinaryPrimitives.WriteUInt16BigEndian(prime[2..], 1); // x = 1
        BinaryPrimitives.WriteUInt16BigEndian(prime[4..], 1); // y = 1
        lock (_writeLock) { _stream!.Write(prime); }
    }

    /// <summary>Send a pointer (mouse) event to the VNC server.</summary>
    /// <param name="x">X position in framebuffer coordinates.</param>
    /// <param name="y">Y position in framebuffer coordinates.</param>
    /// <param name="buttonMask">Button mask (bit 0 = left, bit 1 = middle, bit 2 = right).</param>
    public void SendPointerEvent(ushort x, ushort y, byte buttonMask = 0)
    {
        if (!_connected) throw new InvalidOperationException("Not connected.");

        // Clamp to framebuffer bounds
        x = Math.Min(x, (ushort)(_framebufferWidth - 1));
        y = Math.Min(y, (ushort)(_framebufferHeight - 1));

        // RFB PointerEvent: [type(1)] [button-mask(1)] [x(2)] [y(2)]
        Span<byte> buf = stackalloc byte[6];
        buf[0] = 5; // message-type: PointerEvent
        buf[1] = buttonMask;
        BinaryPrimitives.WriteUInt16BigEndian(buf[2..], x);
        BinaryPrimitives.WriteUInt16BigEndian(buf[4..], y);

        lock (_writeLock)
        {
            _stream!.Write(buf);
        }
    }

    // ── RFB Handshake ───────────────────────────────────────────────────

    private async Task HandshakeVersionAsync(CancellationToken ct)
    {
        // Server sends 12 bytes: "RFB 003.008\n"
        var serverVersion = new byte[12];
        await ReadExactAsync(serverVersion, ct);
        var versionStr = Encoding.ASCII.GetString(serverVersion).Trim();

        if (!versionStr.StartsWith("RFB "))
            throw new InvalidOperationException($"Not a VNC server: {versionStr}");

        // Reply with version 3.8 (widely supported, including TightVNC)
        await _stream!.WriteAsync("RFB 003.008\n"u8.ToArray(), ct);
    }

    private async Task HandshakeSecurityAsync(CancellationToken ct)
    {
        // RFB 3.8: server sends number-of-security-types, then the list
        var countBuf = new byte[1];
        await ReadExactAsync(countBuf, ct);
        int count = countBuf[0];

        if (count == 0)
        {
            // Connection failed — read reason
            var reasonLen = new byte[4];
            await ReadExactAsync(reasonLen, ct);
            int len = (int)BinaryPrimitives.ReadUInt32BigEndian(reasonLen);
            var reason = new byte[len];
            await ReadExactAsync(reason, ct);
            throw new InvalidOperationException($"VNC connection refused: {Encoding.UTF8.GetString(reason)}");
        }

        var types = new byte[count];
        await ReadExactAsync(types, ct);

        // Prefer VNC Authentication (2), fall back to None (1)
        if (types.Contains((byte)2) && _password is not null)
        {
            await _stream!.WriteAsync(new byte[] { 2 }, ct);
            await VncAuthAsync(ct);
        }
        else if (types.Contains((byte)1))
        {
            await _stream!.WriteAsync(new byte[] { 1 }, ct);
        }
        else
        {
            throw new InvalidOperationException("No supported security type (need None or VNC Authentication).");
        }

        // SecurityResult
        var result = new byte[4];
        await ReadExactAsync(result, ct);
        uint secResult = BinaryPrimitives.ReadUInt32BigEndian(result);
        if (secResult != 0)
        {
            // Try to read failure reason (RFB 3.8)
            try
            {
                var reasonLen = new byte[4];
                await ReadExactAsync(reasonLen, ct);
                int len = (int)BinaryPrimitives.ReadUInt32BigEndian(reasonLen);
                var reason = new byte[len];
                await ReadExactAsync(reason, ct);
                throw new InvalidOperationException($"VNC auth failed: {Encoding.UTF8.GetString(reason)}");
            }
            catch (IOException)
            {
                throw new InvalidOperationException("VNC authentication failed.");
            }
        }
    }

    private async Task VncAuthAsync(CancellationToken ct)
    {
        // Server sends 16-byte challenge
        var challenge = new byte[16];
        await ReadExactAsync(challenge, ct);

        // DES-encrypt the challenge with the password (VNC style: reverse bits of each byte)
        var key = new byte[8];
        var pwBytes = Encoding.ASCII.GetBytes(_password ?? "");
        Array.Copy(pwBytes, key, Math.Min(pwBytes.Length, 8));

        // VNC reverses bits of each key byte
        for (int i = 0; i < 8; i++)
            key[i] = ReverseBits(key[i]);

        // Encrypt two 8-byte blocks with DES-ECB
        var response = new byte[16];
        using var des = DES.Create();
        des.Mode = CipherMode.ECB;
        des.Padding = PaddingMode.None;
        des.Key = key;

        using var encryptor = des.CreateEncryptor();
        encryptor.TransformBlock(challenge, 0, 8, response, 0);
        encryptor.TransformBlock(challenge, 8, 8, response, 8);

        await _stream!.WriteAsync(response, ct);
    }

    private async Task ClientInitAsync(CancellationToken ct)
    {
        // ClientInit: shared-flag = 1 (allow other clients)
        await _stream!.WriteAsync(new byte[] { 1 }, ct);

        // ServerInit: width(2) + height(2) + pixel-format(16) + name-length(4) + name
        var header = new byte[24]; // 2+2+16+4
        await ReadExactAsync(header, ct);

        _framebufferWidth = BinaryPrimitives.ReadUInt16BigEndian(header.AsSpan(0, 2));
        _framebufferHeight = BinaryPrimitives.ReadUInt16BigEndian(header.AsSpan(2, 2));

        int nameLen = (int)BinaryPrimitives.ReadUInt32BigEndian(header.AsSpan(20, 4));
        var name = new byte[nameLen];
        await ReadExactAsync(name, ct);

        Console.WriteLine($"Connected to VNC: {Encoding.UTF8.GetString(name)} ({_framebufferWidth}x{_framebufferHeight})");
    }

    // ── Background reader ───────────────────────────────────────────────

    private async Task ReadLoopAsync(CancellationToken ct)
    {
        // We must consume server messages to prevent the TCP buffer from filling up.
        // We don't care about frame updates since this is headless.
        var buf = new byte[4096];
        try
        {
            while (!ct.IsCancellationRequested)
            {
                int read = await _stream!.ReadAsync(buf, ct);
                if (read == 0) break; // server closed
            }
        }
        catch (OperationCanceledException) { }
        catch (IOException) { }
        finally
        {
            _connected = false;
        }
    }

    // ── Helpers ──────────────────────────────────────────────────────────

    private async Task ReadExactAsync(byte[] buffer, CancellationToken ct)
    {
        int offset = 0;
        while (offset < buffer.Length)
        {
            int read = await _stream!.ReadAsync(buffer.AsMemory(offset), ct);
            if (read == 0) throw new IOException("VNC server closed the connection.");
            offset += read;
        }
    }

    private static byte ReverseBits(byte b)
    {
        int result = 0;
        for (int i = 0; i < 8; i++)
        {
            result = (result << 1) | (b & 1);
            b >>= 1;
        }
        return (byte)result;
    }

    public async ValueTask DisposeAsync()
    {
        _connected = false;
        if (_readCts is not null)
        {
            await _readCts.CancelAsync();
            try { if (_readTask is not null) await _readTask; } catch { }
            _readCts.Dispose();
        }
        _stream?.Dispose();
        _tcp?.Dispose();
    }
}

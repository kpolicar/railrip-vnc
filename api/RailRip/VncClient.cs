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
    private byte _bitsPerPixel;
    private byte[] _framebuffer = [];
    private TaskCompletionSource<byte[]>? _frameTcs;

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

        // Request 32bpp BGRA pixel format and Raw encoding for framebuffer capture
        _bitsPerPixel = 32;
        await SendSetPixelFormatAsync(ct);
        await SendSetEncodingsAsync(ct);
        _framebuffer = new byte[_framebufferWidth * _framebufferHeight * 4];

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

    /// <summary>Send a key event to the VNC server.</summary>
    /// <param name="keysym">X11 keysym value.</param>
    /// <param name="down">True for key-press, false for key-release.</param>
    public void SendKeyEvent(uint keysym, bool down)
    {
        if (!_connected) throw new InvalidOperationException("Not connected.");

        // RFB KeyEvent: [type(1)] [down-flag(1)] [padding(2)] [key(4)]
        Span<byte> buf = stackalloc byte[8];
        buf[0] = 4; // message-type: KeyEvent
        buf[1] = down ? (byte)1 : (byte)0;
        buf[2] = 0; // padding
        buf[3] = 0; // padding
        BinaryPrimitives.WriteUInt32BigEndian(buf[4..], keysym);

        lock (_writeLock)
        {
            _stream!.Write(buf);
        }
    }

    /// <summary>Request a full framebuffer update and return the pixel data as a BMP.</summary>
    public Task<byte[]> RequestFrameAsync(CancellationToken ct = default)
    {
        if (!_connected) throw new InvalidOperationException("Not connected.");

        var tcs = new TaskCompletionSource<byte[]>(TaskCreationOptions.RunContinuationsAsynchronously);

        if (ct.CanBeCanceled)
            ct.Register(() => tcs.TrySetCanceled(ct));

        // Replace any prior pending request
        Interlocked.Exchange(ref _frameTcs, tcs);

        // Send FramebufferUpdateRequest (message type 3)
        Span<byte> buf = stackalloc byte[10];
        buf[0] = 3; // FramebufferUpdateRequest
        buf[1] = 0; // incremental = 0 (full update)
        BinaryPrimitives.WriteUInt16BigEndian(buf[2..], 0); // x
        BinaryPrimitives.WriteUInt16BigEndian(buf[4..], 0); // y
        BinaryPrimitives.WriteUInt16BigEndian(buf[6..], _framebufferWidth);
        BinaryPrimitives.WriteUInt16BigEndian(buf[8..], _framebufferHeight);

        lock (_writeLock)
        {
            _stream!.Write(buf);
        }

        return tcs.Task;
    }

    /// <summary>Encode raw 32bpp BGRA pixel data as a BMP image.</summary>
    public static byte[] FramebufferToBmp(int width, int height, byte[] pixelData)
    {
        int rowBytes = width * 4;
        int pixelDataSize = rowBytes * height;
        int headerSize = 14 + 40; // BMP file header + BITMAPINFOHEADER
        int fileSize = headerSize + pixelDataSize;

        var bmp = new byte[fileSize];

        // BMP file header (14 bytes)
        bmp[0] = (byte)'B';
        bmp[1] = (byte)'M';
        BinaryPrimitives.WriteInt32LittleEndian(bmp.AsSpan(2), fileSize);
        BinaryPrimitives.WriteInt32LittleEndian(bmp.AsSpan(10), headerSize);

        // BITMAPINFOHEADER (40 bytes)
        BinaryPrimitives.WriteInt32LittleEndian(bmp.AsSpan(14), 40);       // header size
        BinaryPrimitives.WriteInt32LittleEndian(bmp.AsSpan(18), width);
        BinaryPrimitives.WriteInt32LittleEndian(bmp.AsSpan(22), -height);  // negative = top-down
        BinaryPrimitives.WriteInt16LittleEndian(bmp.AsSpan(26), 1);        // planes
        BinaryPrimitives.WriteInt16LittleEndian(bmp.AsSpan(28), 32);       // bits per pixel

        pixelData.AsSpan(0, pixelDataSize).CopyTo(bmp.AsSpan(headerSize));

        return bmp;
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

        // Encrypt two 8-byte blocks with DES-ECB.
        // .NET rejects weak/semi-weak DES keys, but VNC passwords can produce these
        // (e.g. short passwords padded with nulls). We adjust parity bits to satisfy
        // .NET's check while preserving the effective 56-bit key (DES ignores parity).
        var desKey = new byte[8];
        Array.Copy(key, desKey, 8);
        // Adjust parity bits (LSB of each byte) to make odd parity
        for (int i = 0; i < 8; i++)
        {
            int bits = 0;
            for (int j = 1; j < 8; j++)
                bits += (desKey[i] >> j) & 1;
            desKey[i] = (byte)((desKey[i] & 0xFE) | ((bits % 2 == 0) ? 1 : 0));
        }
        // If still detected as weak, flip a parity bit to escape the weak key set
        if (DES.IsWeakKey(desKey) || DES.IsSemiWeakKey(desKey))
        {
            desKey[0] ^= 0x01; // flip parity bit — doesn't affect the 56-bit cipher key
        }

        var response = new byte[16];
        using var des = DES.Create();
        des.Mode = CipherMode.ECB;
        des.Padding = PaddingMode.None;
        des.Key = desKey;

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

    private async Task SendSetPixelFormatAsync(CancellationToken ct)
    {
        // SetPixelFormat: type(1) + padding(3) + pixel-format(16) = 20 bytes
        var buf = new byte[20];
        buf[0] = 0; // message-type: SetPixelFormat
        // Pixel format at offset 4:
        buf[4] = 32;  // bits-per-pixel
        buf[5] = 24;  // depth
        buf[6] = 0;   // big-endian-flag (little-endian)
        buf[7] = 1;   // true-colour-flag
        BinaryPrimitives.WriteUInt16BigEndian(buf.AsSpan(8), 255);   // red-max
        BinaryPrimitives.WriteUInt16BigEndian(buf.AsSpan(10), 255);  // green-max
        BinaryPrimitives.WriteUInt16BigEndian(buf.AsSpan(12), 255);  // blue-max
        buf[14] = 16;  // red-shift
        buf[15] = 8;   // green-shift
        buf[16] = 0;   // blue-shift
        await _stream!.WriteAsync(buf, ct);
    }

    private async Task SendSetEncodingsAsync(CancellationToken ct)
    {
        // SetEncodings: type(1) + padding(1) + number-of-encodings(2) + encodings(4*n)
        var buf = new byte[8]; // 1 encoding
        buf[0] = 2; // message-type: SetEncodings
        BinaryPrimitives.WriteUInt16BigEndian(buf.AsSpan(2), 1); // 1 encoding
        BinaryPrimitives.WriteInt32BigEndian(buf.AsSpan(4), 0);  // Raw encoding = 0
        await _stream!.WriteAsync(buf, ct);
    }

    // ── Background reader ───────────────────────────────────────────────

    private async Task ReadLoopAsync(CancellationToken ct)
    {
        var typeBuf = new byte[1];
        try
        {
            while (!ct.IsCancellationRequested)
            {
                await ReadExactAsync(typeBuf, ct);
                switch (typeBuf[0])
                {
                    case 0: await HandleFramebufferUpdateAsync(ct); break;
                    case 1: await SkipSetColourMapEntriesAsync(ct); break;
                    case 2: break; // Bell — no payload
                    case 3: await SkipServerCutTextAsync(ct); break;
                    default: return; // Unknown message; can't determine length
                }
            }
        }
        catch (OperationCanceledException) { }
        catch (IOException) { }
        finally
        {
            _connected = false;
            _frameTcs?.TrySetCanceled();
        }
    }

    private async Task HandleFramebufferUpdateAsync(CancellationToken ct)
    {
        // padding(1) + number-of-rectangles(2)
        var header = new byte[3];
        await ReadExactAsync(header, ct);
        ushort numRects = BinaryPrimitives.ReadUInt16BigEndian(header.AsSpan(1, 2));

        int bytesPerPixel = _bitsPerPixel / 8;

        for (int i = 0; i < numRects; i++)
        {
            var rectHeader = new byte[12]; // x(2)+y(2)+w(2)+h(2)+encoding(4)
            await ReadExactAsync(rectHeader, ct);

            ushort rx = BinaryPrimitives.ReadUInt16BigEndian(rectHeader.AsSpan(0, 2));
            ushort ry = BinaryPrimitives.ReadUInt16BigEndian(rectHeader.AsSpan(2, 2));
            ushort rw = BinaryPrimitives.ReadUInt16BigEndian(rectHeader.AsSpan(4, 2));
            ushort rh = BinaryPrimitives.ReadUInt16BigEndian(rectHeader.AsSpan(6, 2));
            int encoding = BinaryPrimitives.ReadInt32BigEndian(rectHeader.AsSpan(8, 4));

            if (rx + rw > _framebufferWidth || ry + rh > _framebufferHeight)
                throw new InvalidOperationException("Rectangle exceeds framebuffer dimensions.");

            if (encoding == 0) // Raw
            {
                int dataLen = rw * rh * bytesPerPixel;
                var pixelData = new byte[dataLen];
                await ReadExactAsync(pixelData, ct);

                for (int row = 0; row < rh; row++)
                {
                    int srcOffset = row * rw * bytesPerPixel;
                    int dstOffset = ((ry + row) * _framebufferWidth + rx) * bytesPerPixel;
                    Array.Copy(pixelData, srcOffset, _framebuffer, dstOffset, rw * bytesPerPixel);
                }
            }
            else
            {
                throw new InvalidOperationException($"Unsupported encoding: {encoding}");
            }
        }

        var tcs = Interlocked.Exchange(ref _frameTcs, null);
        tcs?.TrySetResult(FramebufferToBmp(_framebufferWidth, _framebufferHeight, _framebuffer));
    }

    private async Task SkipSetColourMapEntriesAsync(CancellationToken ct)
    {
        // padding(1) + first-colour(2) + number-of-colours(2)
        var header = new byte[5];
        await ReadExactAsync(header, ct);
        ushort numColours = BinaryPrimitives.ReadUInt16BigEndian(header.AsSpan(3, 2));
        var data = new byte[numColours * 6]; // each colour: r(2)+g(2)+b(2)
        await ReadExactAsync(data, ct);
    }

    private async Task SkipServerCutTextAsync(CancellationToken ct)
    {
        // padding(3) + length(4)
        var header = new byte[7];
        await ReadExactAsync(header, ct);
        int len = (int)BinaryPrimitives.ReadUInt32BigEndian(header.AsSpan(3, 4));
        if (len > 0)
        {
            var data = new byte[len];
            await ReadExactAsync(data, ct);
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

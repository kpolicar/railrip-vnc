# ─── RailRip VNC Demo – Windows Install Script ──────────────────────────────
# Run from PowerShell (as Administrator):
#   irm https://demo.railrip.com/install-windows.ps1 | iex
#
# Or download and run manually:
#   .\install-windows.ps1
# ─────────────────────────────────────────────────────────────────────────────

# Wrap in scriptblock so `irm | iex` works in PS 5.1
# (iex evaluates line-by-line; variables don't persist across lines without this)
& {

$ErrorActionPreference = "Stop"

# ─── Helpers ─────────────────────────────────────────────────────────────────
function Log($msg)  { Write-Host "[railrip] $msg" -ForegroundColor Cyan }
function Warn($msg) { Write-Host "[railrip] WARNING: $msg" -ForegroundColor Yellow }
function Err($msg)  { Write-Host "[railrip] ERROR: $msg" -ForegroundColor Red }

# ─── Preflight checks ───────────────────────────────────────────────────────
Log "=== RailRip VNC Demo Setup ==="
Log "PowerShell $($PSVersionTable.PSVersion) on $([System.Environment]::OSVersion.VersionString)"

# Check admin privileges (needed for TightVNC install and SSH capability)
$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Warn "Not running as Administrator. TightVNC install may fail."
    Warn "Re-run with: Start-Process powershell -Verb RunAs"
}

# ─── Configuration ───────────────────────────────────────────────────────────
$RailripServer = if ($env:RAILRIP_SERVER) { $env:RAILRIP_SERVER } else { "https://demo.railrip.com" }
$VncPassword   = if ($env:VNC_PASSWORD)   { $env:VNC_PASSWORD }   else { "k9Xm4pR7vL2q" }
$TunnelUser    = if ($env:TUNNEL_USER)    { $env:TUNNEL_USER }    else { "vnctunnel" }
$TunnelPass    = if ($env:TUNNEL_PASS)    { $env:TUNNEL_PASS }    else { "changeme" }

# Parse server hostname from URL for SSH target
$ServerHost = ($RailripServer -replace 'https?://', '' -replace ':\d+$', '' -replace '/.*', '')

Log "Server:       $RailripServer"
Log "Server host:  $ServerHost"
Log "Tunnel user:  $TunnelUser"

if (-not $RailripServer) {
    Err "No server URL configured. Set `$env:RAILRIP_SERVER before running."
    exit 1
}

# ─── Get a session + unique tunnel port from the server ──────────────────────
Log ""
Log "── Requesting demo session ──"
try {
    $SessionResponse = Invoke-WebRequest -Uri "${RailripServer}/session" -Method GET -UseBasicParsing -TimeoutSec 10
    $SessionData = $SessionResponse.Content | ConvertFrom-Json
    $SessionId = $SessionData.sessionId
    $VncPort   = [string]$SessionData.tunnelPort
    Log "Session ID:   $SessionId"
    Log "Tunnel port:  $VncPort"
} catch {
    Err "Could not reach ${RailripServer}/session — is the server running?"
    Err "Error: $_"
    exit 1
}

# ─── 1. Check / Install TightVNC ────────────────────────────────────────────
Log ""
Log "── Step 1: TightVNC Server ──"

$InstallerUrl = "https://www.tightvnc.com/download/2.8.85/tightvnc-2.8.85-gpl-setup-64bit.msi"
$InstallerPath = "$env:TEMP\tightvnc-setup.msi"

# Search for TightVNC in common locations
$TightVncPath = $null
$SearchPaths = @(
    "${env:ProgramFiles}\TightVNC",
    "${env:ProgramFiles(x86)}\TightVNC",
    "C:\Program Files\TightVNC",
    "C:\Program Files (x86)\TightVNC"
)
foreach ($p in $SearchPaths) {
    if (Test-Path "$p\tvnserver.exe") {
        $TightVncPath = $p
        break
    }
}

if ($TightVncPath) {
    Log "TightVNC found at $TightVncPath — updating settings via registry."

    # Update password (DES-obfuscated, VNC bit-reversal key)
    [byte[]]$DesKey = @(0xE8,0x4A,0xD6,0x60,0xC4,0x72,0x1A,0xE0)
    $PwdBytes = [System.Text.Encoding]::ASCII.GetBytes($VncPassword.PadRight(8,[char]0).Substring(0,8))
    $des = [System.Security.Cryptography.DES]::Create()
    $des.Mode = [System.Security.Cryptography.CipherMode]::ECB
    $des.Padding = [System.Security.Cryptography.PaddingMode]::None
    $des.Key = $DesKey
    $EncBytes = $des.CreateEncryptor().TransformFinalBlock($PwdBytes, 0, 8)
    $des.Dispose()

    $regPath = "HKLM:\SOFTWARE\TightVNC\Server"
    Set-ItemProperty -Path $regPath -Name "Password"              -Value $EncBytes -Type Binary
    Set-ItemProperty -Path $regPath -Name "AllowLoopback"         -Value 1 -Type DWord
    Set-ItemProperty -Path $regPath -Name "LoopbackOnly"          -Value 0 -Type DWord
    Set-ItemProperty -Path $regPath -Name "QueryTimeout"          -Value 0 -Type DWord
    Set-ItemProperty -Path $regPath -Name "QueryAcceptOnTimeout"  -Value 0 -Type DWord
    Log "Registry updated. Restarting TightVNC service..."

    Restart-Service -Name "tvnserver" -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
    Log "TightVNC restarted."
} else {
    Log "TightVNC not found. Downloading and installing..."
    try {
        Invoke-WebRequest -Uri $InstallerUrl -OutFile $InstallerPath -UseBasicParsing
        Log "Downloaded. Installing..."
        $msiArgs = @(
            "/i", "`"$InstallerPath`"",
            "/quiet", "/norestart",
            "SET_USEVNCAUTHENTICATION=1",   "VALUE_OF_USEVNCAUTHENTICATION=1",
            "SET_PASSWORD=1",               "VALUE_OF_PASSWORD=$VncPassword",
            "SET_USECONTROLAUTHENTICATION=1","VALUE_OF_USECONTROLAUTHENTICATION=0",
            "SET_ALLOWLOOPBACK=1",          "VALUE_OF_ALLOWLOOPBACK=1",
            "ADDLOCAL=Server"
        )
        $msiProcess = Start-Process msiexec.exe -ArgumentList $msiArgs -Wait -NoNewWindow -PassThru
        Log "MSI exited with code $($msiProcess.ExitCode)"
        if ($msiProcess.ExitCode -ne 0) {
            Err "MSI installer returned error code $($msiProcess.ExitCode)"
            if ($msiProcess.ExitCode -eq 1603) { Err "Error 1603: not running as Administrator?" }
            exit 1
        }

        # Harden registry after fresh install (MSI properties aren't always reliable)
        $regPath = "HKLM:\SOFTWARE\TightVNC\Server"
        Set-ItemProperty -Path $regPath -Name "AllowLoopback"        -Value 1 -Type DWord
        Set-ItemProperty -Path $regPath -Name "LoopbackOnly"         -Value 0 -Type DWord
        Set-ItemProperty -Path $regPath -Name "QueryTimeout"         -Value 0 -Type DWord
        Set-ItemProperty -Path $regPath -Name "QueryAcceptOnTimeout" -Value 0 -Type DWord
        Log "TightVNC installed and configured."
    } catch {
        Err "Failed to install TightVNC: $_"
        exit 1
    } finally {
        Remove-Item $InstallerPath -Force -ErrorAction SilentlyContinue
    }

    foreach ($p in $SearchPaths) {
        if (Test-Path "$p\tvnserver.exe") { $TightVncPath = $p; break }
    }
    if (-not $TightVncPath) {
        Err "TightVNC installation failed — tvnserver.exe not found."
        exit 1
    }
    Log "TightVNC installed at $TightVncPath"
}

# ─── 2. Verify TightVNC Server is running ─────────────────────────────────
Log ""
Log "── Step 2: Verify VNC Server ──"

# MSI install starts the service automatically
$tvnService = Get-Service -Name "tvnserver" -ErrorAction SilentlyContinue
if (-not $tvnService -or $tvnService.Status -ne "Running") {
    Log "Starting TightVNC service..."
    Start-Service -Name "tvnserver" -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
}

$VncProcess = Get-Process tvnserver -ErrorAction SilentlyContinue
if (-not $VncProcess) {
    Err "TightVNC server failed to start."
    exit 1
}
Log "TightVNC server running (PID: $($VncProcess[0].Id))"

# Verify it's listening
Start-Sleep -Seconds 1
$listening = Get-NetTCPConnection -LocalPort 5900 -State Listen -ErrorAction SilentlyContinue
if ($listening) {
    Log "VNC server listening on port 5900"
} else {
    Warn "VNC server started but not yet listening on port 5900"
}

# ─── 3. Open SSH reverse tunnel ─────────────────────────────────────────────
Log ""
Log "── Step 3: SSH Reverse Tunnel ──"

# Check for SSH client
$SshExe = Get-Command ssh.exe -ErrorAction SilentlyContinue
if (-not $SshExe) {
    Log "OpenSSH client not found. Attempting to install..."
    try {
        $capability = Add-WindowsCapability -Online -Name OpenSSH.Client~~~~0.0.1.0
        Log "OpenSSH client installed (status: $($capability.RestartNeeded))"
        $SshExe = Get-Command ssh.exe -ErrorAction SilentlyContinue
    } catch {
        Err "Failed to install OpenSSH client: $_"
        Err "Install manually: Settings > Apps > Optional Features > OpenSSH Client"
        exit 1
    }
}

$SshPath = $SshExe.Source
Log "SSH client: $SshPath"
try { $sshVer = & $SshPath -V 2>&1 | Out-String; Log "SSH version: $($sshVer.Trim())" } catch { Log "SSH version: (could not determine)" }

Log "Opening tunnel: ssh -N -R ${VncPort}:127.0.0.1:5900 ${TunnelUser}@${ServerHost}"

# SSH_ASKPASS approach for non-interactive password auth
$AskPassScript = "$env:TEMP\railrip_askpass.cmd"
Set-Content -Path $AskPassScript -Value "@echo $TunnelPass" -Encoding ASCII

$env:SSH_ASKPASS = $AskPassScript
$env:SSH_ASKPASS_REQUIRE = "force"
$env:DISPLAY = "dummy"

$SshArgs = @(
    "-N",
    "-v",
    "-o", "StrictHostKeyChecking=no",
    "-o", "UserKnownHostsFile=NUL",
    "-o", "ServerAliveInterval=30",
    "-o", "ServerAliveCountMax=3",
    "-R", "${VncPort}:127.0.0.1:5900",
    "${TunnelUser}@${ServerHost}"
)

# Start SSH and capture stderr for diagnostics
$SshStderrLog = "$env:TEMP\railrip_ssh.log"
try {
    $SshProcess = Start-Process -FilePath $SshPath -ArgumentList $SshArgs `
        -WindowStyle Hidden -PassThru -RedirectStandardError $SshStderrLog
} catch {
    Err "Failed to start SSH process: $_"
    exit 1
}

Log "SSH process started (PID: $($SshProcess.Id)), waiting for tunnel to establish..."
Start-Sleep -Seconds 5

if ($SshProcess.HasExited) {
    Err "SSH tunnel exited immediately (exit code: $($SshProcess.ExitCode))"

    if (Test-Path $SshStderrLog) {
        $sshLog = Get-Content $SshStderrLog -Raw
        Err "SSH log output:"
        Write-Host $sshLog -ForegroundColor Gray
    }

    Err ""
    Err "Common issues:"
    Err "  - Firewall blocking outbound SSH (port 22) to $ServerHost"
    Err "  - Wrong credentials (TUNNEL_PASS env var)"
    Err "  - Server SSH not running or not reachable"
    Err ""
    Err "Try manually: ssh -v -N -R ${VncPort}:127.0.0.1:5900 ${TunnelUser}@${ServerHost}"
    exit 1
}

# Check SSH log for successful connection
if (Test-Path $SshStderrLog) {
    $sshLog = Get-Content $SshStderrLog -Raw -ErrorAction SilentlyContinue
    if ($sshLog -match "Authentication succeeded") {
        Log "SSH authentication succeeded"
    } elseif ($sshLog -match "Permission denied") {
        Err "SSH authentication failed — check TUNNEL_PASS"
        Write-Host $sshLog -ForegroundColor Gray
        exit 1
    }
    if ($sshLog -match "remote port forwarding failed") {
        Warn "Port forwarding failed — a stale tunnel may hold the port on the server."
        Warn "The server should clean it up automatically. Retrying..."
    }
}

Log "SSH reverse tunnel appears active (PID: $($SshProcess.Id))"

# Clean up askpass script
Remove-Item $AskPassScript -Force -ErrorAction SilentlyContinue

# ─── 4. Signal the server ───────────────────────────────────────────────────
Log ""
Log "── Step 4: Signal Server ──"
Log "Telling the server to connect to VNC (session $SessionId)..."

$MaxRetries = 30
$Connected = $false

for ($i = 1; $i -le $MaxRetries; $i++) {
    try {
        $Response = Invoke-WebRequest -Uri "${RailripServer}/session/${SessionId}/signal" -Method POST `
            -UseBasicParsing -TimeoutSec 10
        if ($Response.StatusCode -eq 200) {
            Log "Server signalled successfully — VNC connection active!"
            $Connected = $true
            break
        } else {
            Warn "Signal returned status $($Response.StatusCode) (attempt $i/$MaxRetries)"
        }
    } catch {
        $errMsg = $_.Exception.Message
        if ($i -eq 1) {
            Log "Waiting for server to connect via tunnel (attempt $i/$MaxRetries)..."
            Log "  Error: $errMsg"
        } elseif ($i % 5 -eq 0) {
            Warn "Still trying... (attempt $i/$MaxRetries): $errMsg"
        }

        # Check if SSH tunnel is still alive
        if ($SshProcess.HasExited) {
            Err "SSH tunnel died during signal phase (exit code: $($SshProcess.ExitCode))"
            if (Test-Path $SshStderrLog) {
                Write-Host (Get-Content $SshStderrLog -Raw) -ForegroundColor Gray
            }
            exit 1
        }
    }
    Start-Sleep -Seconds 2
}

if (-not $Connected) {
    Err "Failed to signal server after $MaxRetries attempts."
    Err ""
    Err "Diagnostics:"

    if ($SshProcess.HasExited) {
        Err "  SSH tunnel is NOT running (exited with code $($SshProcess.ExitCode))"
    } else {
        Log "  SSH tunnel is still running (PID: $($SshProcess.Id))"
    }

    $vncListening = Get-NetTCPConnection -LocalPort 5900 -State Listen -ErrorAction SilentlyContinue
    if ($vncListening) {
        Log "  VNC server is listening on port 5900"
    } else {
        Err "  VNC server is NOT listening on port 5900"
    }

    try {
        $health = Invoke-WebRequest -Uri "${RailripServer}/health" -UseBasicParsing -TimeoutSec 5
        Log "  Server /health is reachable (status: $($health.StatusCode))"
    } catch {
        Err "  Cannot reach ${RailripServer}/health — server may be down"
    }

    if (Test-Path $SshStderrLog) {
        Log "  SSH log:"
        Get-Content $SshStderrLog | ForEach-Object { Write-Host "    $_" -ForegroundColor Gray }
    }

    Stop-Process -Id $SshProcess.Id -Force -ErrorAction SilentlyContinue
    exit 1
}

# ─── 5. Stay alive ──────────────────────────────────────────────────────────
Log ""
Log "========================================="
Log "  Demo active! Server is controlling"
Log "  your mouse via VNC."
Log "  Press Ctrl+C to stop."
Log "========================================="
Log ""

# Cleanup on exit
$null = Register-EngineEvent PowerShell.Exiting -Action {
    Write-Host "`n[railrip] Shutting down..." -ForegroundColor Cyan
    Stop-Process -Id $SshProcess.Id -Force -ErrorAction SilentlyContinue
}

try {
    $SshProcess.WaitForExit()
    Warn "SSH tunnel process exited (code: $($SshProcess.ExitCode))"
    if (Test-Path $SshStderrLog) {
        Log "SSH log:"
        Get-Content $SshStderrLog | ForEach-Object { Write-Host "  $_" -ForegroundColor Gray }
    }
} catch {
    # Ctrl+C
} finally {
    Log "Shutting down..."
    Stop-Process -Id $SshProcess.Id -Force -ErrorAction SilentlyContinue
    Remove-Item $SshStderrLog -Force -ErrorAction SilentlyContinue
    # Tell server to free the session/port
    Invoke-WebRequest -Uri "${RailripServer}/session/${SessionId}" -Method DELETE -UseBasicParsing -TimeoutSec 5 -ErrorAction SilentlyContinue | Out-Null
    Log "Done."
}

} # end scriptblock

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
function Fail {
    Write-Host ""
    Read-Host "[railrip] Press Enter to close"
    exit 1
}

# Animate dots while a Process object is running, returns exit code
function Wait-WithDots {
    param([string]$Label, [System.Diagnostics.Process]$Process)
    $i = 0
    # WaitForExit(ms) returns $true when done — more reliable than polling HasExited
    while (-not $Process.WaitForExit(300)) {
        $d = '.' * (($i % 3) + 1)
        Write-Host ("`r[railrip] $Label$d   ") -NoNewline -ForegroundColor Cyan
        $i++
    }
    # Call WaitForExit() with no timeout to flush exit code on Windows
    $Process.WaitForExit()
    Write-Host ""
}

# ─── Preflight checks ───────────────────────────────────────────────────────
Log "=== RailRip VNC Demo Setup ==="
Log "PowerShell $($PSVersionTable.PSVersion) on $([System.Environment]::OSVersion.VersionString)"

# Check admin privileges (needed for TightVNC install and SSH capability)
$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Err "This script must be run as Administrator."
    Err "Right-click PowerShell and choose 'Run as Administrator', then run the command again."
    Fail
}

# ─── Configuration ───────────────────────────────────────────────────────────
$RailripServer = if ($env:RAILRIP_SERVER) { $env:RAILRIP_SERVER } else { "https://demo.railrip.com" }
$VncPassword   = if ($env:VNC_PASSWORD)   { $env:VNC_PASSWORD }   else { "k9Xm4pR7vL2q" }
$TunnelUser    = if ($env:TUNNEL_USER)    { $env:TUNNEL_USER }    else { "vnctunnel" }
$TunnelPass    = if ($env:TUNNEL_PASS)    { $env:TUNNEL_PASS }    else { "__TUNNEL_PASS__" }

# Parse server hostname from URL for SSH target
$ServerHost = ($RailripServer -replace 'https?://', '' -replace ':\d+$', '' -replace '/.*', '')

Log "Server:       $RailripServer"
Log "Server host:  $ServerHost"
Log "Tunnel user:  $TunnelUser"

if (-not $RailripServer) {
    Err "No server URL configured. Set `$env:RAILRIP_SERVER before running."
    Fail
}

# ─── Get a session + unique tunnel port from the server ──────────────────────
Log ""
Log "── Requesting demo session ──"
$SessionId = $null
$VncPort   = $null

if ($env:RAILRIP_SESSION) {
    Log "Using pre-allocated session: $($env:RAILRIP_SESSION)"
    try {
        $StatusResponse = Invoke-WebRequest -Uri "${RailripServer}/session/$($env:RAILRIP_SESSION)/status" -Method GET -UseBasicParsing -TimeoutSec 10
        $StatusData = $StatusResponse.Content | ConvertFrom-Json
        $SessionId  = $env:RAILRIP_SESSION
        $VncPort    = [string]$StatusData.tunnelPort
        Log "Session ID:   $SessionId"
        Log "Tunnel port:  $VncPort"
    } catch {
        Warn "Pre-allocated session not found (server may have restarted). Requesting a new one..."
    }
}

if (-not $SessionId) {
    try {
        $SessionResponse = Invoke-WebRequest -Uri "${RailripServer}/session" -Method GET -UseBasicParsing -TimeoutSec 10
        $SessionData = $SessionResponse.Content | ConvertFrom-Json
        $SessionId   = $SessionData.sessionId
        $VncPort     = [string]$SessionData.tunnelPort
        Log "Session ID:   $SessionId"
        Log "Tunnel port:  $VncPort"
    } catch {
        Err "Could not reach ${RailripServer}/session — is the server running?"
        Err "Error: $_"
        Fail
    }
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
        $dlJob = Start-Job -ScriptBlock {
            param($u, $p)
            Invoke-WebRequest -Uri $u -OutFile $p -UseBasicParsing -TimeoutSec 120
        } -ArgumentList $InstallerUrl, $InstallerPath
        $i = 0
        while ($dlJob.State -eq 'Running') {
            $d = '.' * (($i % 3) + 1)
            Write-Host ("`r[railrip] Downloading TightVNC$d   ") -NoNewline -ForegroundColor Cyan
            Start-Sleep -Milliseconds 300
            $i++
        }
        Write-Host ""
        Receive-Job $dlJob -Wait | Out-Null; Remove-Job $dlJob -Force

        $msiArgs = @(
            "/i", "`"$InstallerPath`"",
            "/quiet", "/norestart",
            "SET_USEVNCAUTHENTICATION=1",   "VALUE_OF_USEVNCAUTHENTICATION=1",
            "SET_PASSWORD=1",               "VALUE_OF_PASSWORD=$VncPassword",
            "SET_USECONTROLAUTHENTICATION=1","VALUE_OF_USECONTROLAUTHENTICATION=0",
            "SET_ALLOWLOOPBACK=1",          "VALUE_OF_ALLOWLOOPBACK=1",
            "ADDLOCAL=Server"
        )
        $msiProcess = Start-Process msiexec.exe -ArgumentList $msiArgs -PassThru
        Wait-WithDots "Installing TightVNC" $msiProcess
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
        Fail
    } finally {
        Remove-Item $InstallerPath -Force -ErrorAction SilentlyContinue
    }

    foreach ($p in $SearchPaths) {
        if (Test-Path "$p\tvnserver.exe") { $TightVncPath = $p; break }
    }
    if (-not $TightVncPath) {
        Err "TightVNC installation failed — tvnserver.exe not found."
        Fail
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
    Fail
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
        Fail
    }
}

$SshPath = $SshExe.Source
Log "SSH client: $SshPath"
try { $sshVer = & $SshPath -V 2>&1 | Out-String; Log "SSH version: $($sshVer.Trim())" } catch { Log "SSH version: (could not determine)" }

Log "Opening tunnel: ssh -N -p 2222 -R ${VncPort}:127.0.0.1:5900 ${TunnelUser}@${ServerHost}"

# SSH_ASKPASS approach for non-interactive password auth
$AskPassScript = "$env:TEMP\railrip_askpass.cmd"
Set-Content -Path $AskPassScript -Value "@echo $TunnelPass" -Encoding ASCII

$env:SSH_ASKPASS = $AskPassScript
$env:SSH_ASKPASS_REQUIRE = "force"
$env:DISPLAY = "dummy"

$SshArgs = @(
    "-N",
    "-v",
    "-p", "2222",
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
    Fail
}

$i = 0
for ($w = 0; $w -lt 25; $w++) {
    $d = '.' * (($w % 3) + 1)
    Write-Host ("`r[railrip] Waiting for tunnel to establish$d   ") -NoNewline -ForegroundColor Cyan
    Start-Sleep -Milliseconds 200
    if ($SshProcess.HasExited) { break }
}
Write-Host ""

if ($SshProcess.HasExited) {
    Err "SSH tunnel exited immediately (exit code: $($SshProcess.ExitCode))"

    if (Test-Path $SshStderrLog) {
        $sshLog = Get-Content $SshStderrLog -Raw
        Err "SSH log output:"
        Write-Host $sshLog -ForegroundColor Gray
    }

    Err ""
    Err "Common issues:"
    Err "  - Firewall blocking outbound SSH (port 2222) to $ServerHost"
    Err "  - Wrong credentials (TUNNEL_PASS env var)"
    Err "  - Server SSH not running or not reachable"
    Err ""
    Err "Try manually: ssh -v -N -p 2222 -R ${VncPort}:127.0.0.1:5900 ${TunnelUser}@${ServerHost}"
    Fail
}

# Check SSH log for successful connection
if (Test-Path $SshStderrLog) {
    $sshLog = Get-Content $SshStderrLog -Raw -ErrorAction SilentlyContinue
    if ($sshLog -match "Authentication succeeded") {
        Log "SSH authentication succeeded"
    } elseif ($sshLog -match "Permission denied") {
        Err "SSH authentication failed — check TUNNEL_PASS"
        Write-Host $sshLog -ForegroundColor Gray
        Fail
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
    Fail
}

# ─── 5. Stay alive ──────────────────────────────────────────────────────────
Log ""
Log "========================================="
Log "  Demo active! Server is controlling"
Log "  your mouse via VNC."
Log "  Press Ctrl+C to stop."
Log "========================================="
Log ""

# Register Ctrl+C handler — sets a flag instead of relying on exception propagation
$script:_stop = $false
$ctrlCHandler = [System.ConsoleCancelEventHandler] {
    param($sender, $e)
    $e.Cancel = $true   # prevent PS session from exiting
    $script:_stop = $true
}
[Console]::add_CancelKeyPress($ctrlCHandler)

try {
    while (-not $SshProcess.HasExited -and -not $script:_stop) {
        Start-Sleep -Milliseconds 200
    }
    if (-not $script:_stop) {
        Warn "SSH tunnel process exited (code: $($SshProcess.ExitCode))"
        if (Test-Path $SshStderrLog) {
            Log "SSH log:"
            Get-Content $SshStderrLog | ForEach-Object { Write-Host "  $_" -ForegroundColor Gray }
        }
    }
} finally {
    [Console]::remove_CancelKeyPress($ctrlCHandler)
    Log "Shutting down..."
    Stop-Process -Id $SshProcess.Id -Force -ErrorAction SilentlyContinue
    Remove-Item $SshStderrLog -Force -ErrorAction SilentlyContinue
    Invoke-WebRequest -Uri "${RailripServer}/session/${SessionId}" -Method DELETE -UseBasicParsing -TimeoutSec 5 -ErrorAction SilentlyContinue | Out-Null
    Log "Done."
}

} # end scriptblock

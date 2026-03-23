import { useState, useEffect, useRef, useCallback } from 'react'

const API_BASE = 'https://demo.railrip.com'

type TabId = 'linux' | 'windows-ps' | 'windows-cmd' | 'macos' | 'live'

interface SessionData {
  sid: string
  expires: number
}

function getSessionFromStorage(): SessionData | null {
  try {
    const raw = sessionStorage.getItem('railrip_demo_session')
    if (!raw) return null
    const data: SessionData = JSON.parse(raw)
    if (Date.now() > data.expires) {
      sessionStorage.removeItem('railrip_demo_session')
      return null
    }
    return data
  } catch {
    return null
  }
}

function saveSessionToStorage(sid: string, ttlMs: number) {
  const data: SessionData = { sid, expires: Date.now() + ttlMs }
  sessionStorage.setItem('railrip_demo_session', JSON.stringify(data))
}

export default function TryItWidget() {
  const [activeTab, setActiveTab] = useState<TabId>('linux')
  const [sid, setSid] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const [showLive, setShowLive] = useState(false)
  const [streamStatus, setStreamStatus] = useState<'waiting' | 'live' | 'ended'>('waiting')
  const [countdown, setCountdown] = useState<number | null>(null)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wsRef = useRef<WebSocket | null>(null)
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Fetch or restore session
  useEffect(() => {
    const cached = getSessionFromStorage()
    if (cached) {
      setSid(cached.sid)
      setLoading(false)
      return
    }

    let cancelled = false
    ;(async () => {
      try {
        const res = await fetch(`${API_BASE}/session`)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const json = await res.json()
        if (cancelled) return
        const sessionId = json.sid || json.session_id || json.id
        if (!sessionId) throw new Error('No session ID in response')
        saveSessionToStorage(sessionId, 5 * 60 * 1000)
        setSid(sessionId)
      } catch (err: unknown) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to create session')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => { cancelled = true }
  }, [])

  // WebSocket streaming for live tab
  const connectStream = useCallback(() => {
    if (!sid || wsRef.current) return

    const protocol = API_BASE.startsWith('https') ? 'wss' : 'ws'
    const host = API_BASE.replace(/^https?:\/\//, '')
    const ws = new WebSocket(`${protocol}://${host}/stream?sid=${sid}`)
    wsRef.current = ws

    ws.binaryType = 'arraybuffer'
    setStreamStatus('waiting')

    ws.onmessage = (ev) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      // First frame: show live tab
      if (!showLive) {
        setShowLive(true)
      }
      setStreamStatus('live')

      // Decode the frame
      const blob = new Blob([ev.data], { type: 'image/jpeg' })
      const url = URL.createObjectURL(blob)
      const img = new Image()
      img.onload = () => {
        if (canvas.width !== img.width || canvas.height !== img.height) {
          canvas.width = img.width
          canvas.height = img.height
        }
        ctx.drawImage(img, 0, 0)
        URL.revokeObjectURL(url)
      }
      img.src = url
    }

    ws.onclose = () => {
      wsRef.current = null
      setStreamStatus('ended')
    }

    ws.onerror = () => {
      wsRef.current = null
      setStreamStatus('ended')
    }
  }, [sid, showLive])

  // Auto-connect WebSocket when session is ready
  useEffect(() => {
    if (sid && !wsRef.current) {
      connectStream()
    }
    return () => {
      wsRef.current?.close()
      wsRef.current = null
    }
  }, [sid, connectStream])

  // Countdown timer when live
  useEffect(() => {
    if (streamStatus === 'live' && countdown === null) {
      setCountdown(30)
    }
    if (streamStatus === 'live') {
      countdownRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev === null || prev <= 1) {
            if (countdownRef.current) clearInterval(countdownRef.current)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current)
    }
  }, [streamStatus, countdown])

  // Switch to live tab on first frame
  useEffect(() => {
    if (showLive && streamStatus === 'live') {
      setActiveTab('live')
    }
  }, [showLive, streamStatus])

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(id)
      setTimeout(() => setCopied(null), 2000)
    } catch {
      // Fallback
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      setCopied(id)
      setTimeout(() => setCopied(null), 2000)
    }
  }

  const cmdLinux = sid
    ? `curl -sf ${API_BASE}/install-linux.sh | RAILRIP_SESSION=${sid} bash`
    : ''
  const cmdPS = sid
    ? `$env:RAILRIP_SESSION='${sid}'; irm ${API_BASE}/install-windows.ps1 | iex`
    : ''
  const cmdCMD = sid
    ? `powershell -ExecutionPolicy Bypass -Command "$env:RAILRIP_SESSION='${sid}'; irm ${API_BASE}/install-windows.ps1 | iex"`
    : ''

  const loadingPlaceholder = (
    <code className="cmd-loading" style={{ display: 'block', height: '1.2em', width: '100%' }}>
      &nbsp;
    </code>
  )

  const tabs: { id: TabId; label: string; sub?: string; icon: string; hidden?: boolean }[] = [
    { id: 'linux', label: 'Linux', icon: 'fab fa-linux' },
    { id: 'windows-ps', label: 'Windows', sub: 'PowerShell', icon: 'fab fa-windows' },
    { id: 'windows-cmd', label: 'Windows', sub: 'CMD', icon: 'fas fa-terminal' },
    { id: 'macos', label: 'macOS', icon: 'fab fa-apple' },
    { id: 'live', label: 'Live', icon: '', hidden: !showLive },
  ]

  return (
    <div className="tryit-wrap">
      <div className="tryit-tabs">
        {tabs.map((tab) =>
          tab.hidden ? null : (
            <button
              key={tab.id}
              className={`tryit-tab${activeTab === tab.id ? ' active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.id === 'live' ? (
                <>
                  <span
                    className={`stream-dot ${streamStatus === 'live' ? 'live' : 'waiting'}`}
                  />
                  Live
                </>
              ) : (
                <>
                  <i className={tab.icon} />
                  {tab.label}
                  {tab.sub && <span className="tab-sub">{tab.sub}</span>}
                </>
              )}
            </button>
          )
        )}
      </div>

      {/* Linux panel */}
      {activeTab === 'linux' && (
        <div className="tryit-panel">
          {error ? (
            <div style={{ color: 'var(--red)', fontSize: '0.9rem' }}>
              <i className="fas fa-exclamation-triangle" /> {error}
            </div>
          ) : (
            <div className="tryit-steps">
              <div className="tryit-step">
                <div className="step-num">1</div>
                <div className="step-body">
                  <div className="step-label">
                    <strong>Run the installer</strong> — paste into any terminal
                  </div>
                  <div className="code-block">
                    {loading ? (
                      loadingPlaceholder
                    ) : (
                      <code>{cmdLinux}</code>
                    )}
                    <button
                      className={`copy-btn${copied === 'linux' ? ' copied' : ''}`}
                      disabled={loading}
                      onClick={() => handleCopy(cmdLinux, 'linux')}
                    >
                      {copied === 'linux' ? (
                        <i className="fas fa-check" />
                      ) : (
                        <i className="far fa-copy" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
              <div className="tryit-step">
                <div className="step-num">2</div>
                <div className="step-body">
                  <div className="step-label">
                    <strong>Watch the stream</strong> — frames appear in the{' '}
                    <strong>Live</strong> tab once connected
                  </div>
                </div>
              </div>
            </div>
          )}
          <div className="tryit-note">
            <i className="fas fa-info-circle" />
            <span>
              This creates a temporary demo session. No account needed. Session
              expires in 5 minutes.
            </span>
          </div>
        </div>
      )}

      {/* Windows PowerShell panel */}
      {activeTab === 'windows-ps' && (
        <div className="tryit-panel">
          {error ? (
            <div style={{ color: 'var(--red)', fontSize: '0.9rem' }}>
              <i className="fas fa-exclamation-triangle" /> {error}
            </div>
          ) : (
            <div className="tryit-steps">
              <div className="tryit-step">
                <div className="step-num">1</div>
                <div className="step-body">
                  <div className="step-label">
                    <strong>Open PowerShell</strong> — press <kbd>Win+X</kbd> then
                    select <strong>Terminal</strong>
                  </div>
                </div>
              </div>
              <div className="tryit-step">
                <div className="step-num">2</div>
                <div className="step-body">
                  <div className="step-label">
                    <strong>Run the installer</strong>
                  </div>
                  <div className="code-block">
                    {loading ? (
                      loadingPlaceholder
                    ) : (
                      <code>{cmdPS}</code>
                    )}
                    <button
                      className={`copy-btn${copied === 'ps' ? ' copied' : ''}`}
                      disabled={loading}
                      onClick={() => handleCopy(cmdPS, 'ps')}
                    >
                      {copied === 'ps' ? (
                        <i className="fas fa-check" />
                      ) : (
                        <i className="far fa-copy" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
              <div className="tryit-step">
                <div className="step-num">3</div>
                <div className="step-body">
                  <div className="step-label">
                    <strong>Watch the stream</strong> — frames appear in the{' '}
                    <strong>Live</strong> tab once connected
                  </div>
                </div>
              </div>
            </div>
          )}
          <div className="tryit-note">
            <i className="fas fa-info-circle" />
            <span>
              This creates a temporary demo session. No account needed. Session
              expires in 5 minutes.
            </span>
          </div>
        </div>
      )}

      {/* Windows CMD panel */}
      {activeTab === 'windows-cmd' && (
        <div className="tryit-panel">
          {error ? (
            <div style={{ color: 'var(--red)', fontSize: '0.9rem' }}>
              <i className="fas fa-exclamation-triangle" /> {error}
            </div>
          ) : (
            <div className="tryit-steps">
              <div className="tryit-step">
                <div className="step-num">1</div>
                <div className="step-body">
                  <div className="step-label">
                    <strong>Open Command Prompt</strong> — press <kbd>Win+R</kbd>,
                    type <kbd>cmd</kbd>, hit Enter
                  </div>
                </div>
              </div>
              <div className="tryit-step">
                <div className="step-num">2</div>
                <div className="step-body">
                  <div className="step-label">
                    <strong>Run the installer</strong>
                  </div>
                  <div className="code-block">
                    {loading ? (
                      loadingPlaceholder
                    ) : (
                      <code>{cmdCMD}</code>
                    )}
                    <button
                      className={`copy-btn${copied === 'cmd' ? ' copied' : ''}`}
                      disabled={loading}
                      onClick={() => handleCopy(cmdCMD, 'cmd')}
                    >
                      {copied === 'cmd' ? (
                        <i className="fas fa-check" />
                      ) : (
                        <i className="far fa-copy" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
              <div className="tryit-step">
                <div className="step-num">3</div>
                <div className="step-body">
                  <div className="step-label">
                    <strong>Watch the stream</strong> — frames appear in the{' '}
                    <strong>Live</strong> tab once connected
                  </div>
                </div>
              </div>
            </div>
          )}
          <div className="tryit-note">
            <i className="fas fa-info-circle" />
            <span>
              This creates a temporary demo session. No account needed. Session
              expires in 5 minutes.
            </span>
          </div>
        </div>
      )}

      {/* macOS panel */}
      {activeTab === 'macos' && (
        <div className="tryit-panel">
          <div className="tryit-coming-soon">
            <i
              className="fab fa-apple"
              style={{ fontSize: '2.5rem', color: 'var(--text-muted)', marginBottom: '16px', display: 'block' }}
            />
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', fontWeight: 600, marginBottom: '8px' }}>
              macOS support coming soon
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Join our{' '}
              <a
                href="https://discord.gg/ZnjEDjj6tK"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'var(--accent)' }}
              >
                Discord
              </a>{' '}
              to get notified when it drops.
            </p>
          </div>
        </div>
      )}

      {/* Live stream panel */}
      {activeTab === 'live' && (
        <div className="tryit-panel tryit-panel-live">
          <canvas
            ref={canvasRef}
            id="tryit-canvas"
            style={{
              display: 'block',
              width: '100%',
              height: 'auto',
              maxHeight: '480px',
              objectFit: 'contain',
              background: '#0a0a0a',
            }}
          />
          <div
            id="stream-countdown-bar"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 14px',
              background: 'rgba(0,0,0,0.4)',
              fontSize: '0.8rem',
              color: 'var(--text-secondary)',
              borderTop: '1px solid var(--border)',
            }}
          >
            <span
              className={`stream-dot ${streamStatus === 'live' ? 'live' : 'waiting'}`}
            />
            {streamStatus === 'waiting' && 'Waiting for connection...'}
            {streamStatus === 'live' &&
              `Streaming${countdown !== null ? ` — ${countdown}s remaining` : ''}`}
            {streamStatus === 'ended' && 'Stream ended'}
          </div>
        </div>
      )}
    </div>
  )
}

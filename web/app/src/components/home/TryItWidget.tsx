import { useState, useEffect, useRef, useCallback } from 'react'
import { useTranslation } from 'react-i18next'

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
  const { t } = useTranslation()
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
    <code className="cmd-loading block h-[1.2em] w-full">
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
            <div className="text-rr-red text-[0.9rem]">
              <i className="fas fa-exclamation-triangle" /> {error}
            </div>
          ) : (
            <div className="tryit-steps">
              <div className="tryit-step">
                <div className="step-num">1</div>
                <div className="step-body">
                  <div className="step-label">
                    <strong>{t('tryit.runInstaller')}</strong> {t('tryit.pasteInTerminal')}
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
                    <strong>{t('tryit.watchStream')}</strong> — {t('tryit.watchStreamDesc')}{' '}
                    <strong>{t('tryit.liveTab')}</strong> {t('tryit.tabOnceConnected')}
                  </div>
                </div>
              </div>
            </div>
          )}
          <div className="tryit-note">
            <i className="fas fa-info-circle" />
            <span>
              {t('tryit.note')}
            </span>
          </div>
        </div>
      )}

      {/* Windows PowerShell panel */}
      {activeTab === 'windows-ps' && (
        <div className="tryit-panel">
          {error ? (
            <div className="text-rr-red text-[0.9rem]">
              <i className="fas fa-exclamation-triangle" /> {error}
            </div>
          ) : (
            <div className="tryit-steps">
              <div className="tryit-step">
                <div className="step-num">1</div>
                <div className="step-body">
                  <div className="step-label">
                    <strong>{t('tryit.openPowerShell')}</strong> — {t('tryit.openPowerShellDesc')} <kbd>Win+X</kbd> {t('tryit.openPowerShellDesc2')}{' '}
                    <strong>{t('tryit.terminal')}</strong>
                  </div>
                </div>
              </div>
              <div className="tryit-step">
                <div className="step-num">2</div>
                <div className="step-body">
                  <div className="step-label">
                    <strong>{t('tryit.runInstaller')}</strong>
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
                    <strong>{t('tryit.watchStream')}</strong> — {t('tryit.watchStreamDesc')}{' '}
                    <strong>{t('tryit.liveTab')}</strong> {t('tryit.tabOnceConnected')}
                  </div>
                </div>
              </div>
            </div>
          )}
          <div className="tryit-note">
            <i className="fas fa-info-circle" />
            <span>
              {t('tryit.note')}
            </span>
          </div>
        </div>
      )}

      {/* Windows CMD panel */}
      {activeTab === 'windows-cmd' && (
        <div className="tryit-panel">
          {error ? (
            <div className="text-rr-red text-[0.9rem]">
              <i className="fas fa-exclamation-triangle" /> {error}
            </div>
          ) : (
            <div className="tryit-steps">
              <div className="tryit-step">
                <div className="step-num">1</div>
                <div className="step-body">
                  <div className="step-label">
                    <strong>{t('tryit.openCmd')}</strong> — {t('tryit.openCmdDesc')} <kbd>Win+R</kbd>,
                    {t('tryit.openCmdDesc2')} <kbd>cmd</kbd>, {t('tryit.openCmdDesc3')}
                  </div>
                </div>
              </div>
              <div className="tryit-step">
                <div className="step-num">2</div>
                <div className="step-body">
                  <div className="step-label">
                    <strong>{t('tryit.runInstaller')}</strong>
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
                    <strong>{t('tryit.watchStream')}</strong> — {t('tryit.watchStreamDesc')}{' '}
                    <strong>{t('tryit.liveTab')}</strong> {t('tryit.tabOnceConnected')}
                  </div>
                </div>
              </div>
            </div>
          )}
          <div className="tryit-note">
            <i className="fas fa-info-circle" />
            <span>
              {t('tryit.note')}
            </span>
          </div>
        </div>
      )}

      {/* macOS panel */}
      {activeTab === 'macos' && (
        <div className="tryit-panel">
          <div className="tryit-coming-soon">
            <i
              className="fab fa-apple text-[2.5rem] text-text-muted mb-4 block"
            />
            <p className="text-text-secondary text-base font-semibold mb-2">
              {t('tryit.macComingSoon')}
            </p>
            <p className="text-text-muted text-[0.85rem]">
              {t('tryit.macJoinDiscord')}{' '}
              <a
                href="https://discord.gg/ZnjEDjj6tK"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent"
              >
                Discord
              </a>{' '}
              {t('tryit.macNotified')}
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
            className="block w-full h-auto max-h-[480px] object-contain bg-[#0a0a0a]"
          />
          <div
            id="stream-countdown-bar"
            className="flex items-center gap-2 px-[14px] py-2 bg-black/40 text-[0.8rem] text-text-secondary border-t border-border"
          >
            <span
              className={`stream-dot ${streamStatus === 'live' ? 'live' : 'waiting'}`}
            />
            {streamStatus === 'waiting' && t('tryit.waitingConnection')}
            {streamStatus === 'live' &&
              `${t('tryit.streaming')}${countdown !== null ? ` — ${countdown}s ${t('tryit.remaining')}` : ''}`}
            {streamStatus === 'ended' && t('tryit.streamEnded')}
          </div>
        </div>
      )}
    </div>
  )
}

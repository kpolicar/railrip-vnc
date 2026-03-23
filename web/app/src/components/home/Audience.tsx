import { useEffect, useRef, useState } from 'react'
import ScrollReveal from '../ScrollReveal'

const styles = {
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '32px',
    marginTop: '48px',
  } as React.CSSProperties,
  card: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: '16px',
    padding: '36px 32px',
  } as React.CSSProperties,
  cardIcon: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    background: 'rgba(255,107,53,0.1)',
    border: '1px solid rgba(255,107,53,0.25)',
    color: 'var(--accent)',
    fontSize: '1.2rem',
    marginBottom: '18px',
  } as React.CSSProperties,
  cardTitle: {
    fontSize: '1.3rem',
    fontWeight: 700,
    color: 'var(--text-primary)',
    marginBottom: '16px',
  } as React.CSSProperties,
  cardDesc: {
    fontSize: '0.92rem',
    color: 'var(--text-secondary)',
    lineHeight: 1.7,
    marginBottom: '20px',
  } as React.CSSProperties,
  warningBox: {
    background: 'rgba(248,113,113,0.06)',
    border: '1px solid rgba(248,113,113,0.2)',
    borderRadius: '10px',
    padding: '14px 18px',
    marginBottom: '20px',
  } as React.CSSProperties,
  warningTitle: {
    fontSize: '0.8rem',
    fontWeight: 700,
    color: 'var(--red)',
    marginBottom: '6px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  } as React.CSSProperties,
  warningDesc: {
    fontSize: '0.82rem',
    color: 'var(--text-muted)',
    lineHeight: 1.5,
  } as React.CSSProperties,
  tagWrap: {
    marginTop: '4px',
  } as React.CSSProperties,
  tagLabel: {
    fontSize: '0.75rem',
    fontWeight: 600,
    color: 'var(--text-muted)',
    marginBottom: '10px',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  } as React.CSSProperties,
  tagList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
  } as React.CSSProperties,
  tag: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '5px 12px',
    borderRadius: '100px',
    fontSize: '0.75rem',
    fontWeight: 600,
    background: 'rgba(74,222,128,0.08)',
    border: '1px solid rgba(74,222,128,0.25)',
    color: 'var(--green)',
  } as React.CSSProperties,
}

const antiCheats = [
  'EasyAntiCheat',
  'Riot Vanguard',
  'Valve Anti-Cheat (VAC)',
  'FairFight',
  'BattlEye',
]

const swapPairs = [
  { original: 'win32api', replacement: 'railrip.win32' },
  { original: 'scapy.all', replacement: 'railrip.scapy' },
]

export default function Audience() {
  const [showRailrip, setShowRailrip] = useState(false)
  const line1Ref = useRef<HTMLSpanElement>(null)
  const line2Ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const interval = setInterval(() => {
      setShowRailrip((prev) => {
        const next = !prev

        const refs = [line1Ref.current, line2Ref.current]
        refs.forEach((el) => {
          if (!el) return
          el.classList.remove('plug-swap-highlight-win32', 'plug-swap-highlight-rr')
          void el.offsetWidth
          el.classList.add(next ? 'plug-swap-highlight-rr' : 'plug-swap-highlight-win32')
          setTimeout(() => {
            el.classList.remove('plug-swap-highlight-win32', 'plug-swap-highlight-rr')
          }, 800)
        })

        return next
      })
    }, 2200)

    return () => clearInterval(interval)
  }, [])

  const mod1 = showRailrip ? swapPairs[0].replacement : swapPairs[0].original
  const mod2 = showRailrip ? swapPairs[1].replacement : swapPairs[1].original

  return (
    <section className="section" id="audience">
      <div className="container">
        <ScrollReveal>
          <div style={{ textAlign: 'center' }}>
            <p className="section-label">Who Is It For</p>
            <h2 className="section-title">
              Built for <span className="highlight">cheat developers</span>
            </h2>
            <p className="section-subtitle" style={{ margin: '0 auto' }}>
              If you're tired of fighting anticheat updates, RailRip gives you a plug-and-play bypass
              so you can focus on what you do best — writing cheat logic.
            </p>
          </div>
        </ScrollReveal>

        <div style={styles.grid}>
          {/* Left card: Cheat Developers */}
          <ScrollReveal direction="left">
            <div style={styles.card}>
              <div style={styles.cardIcon}>
                <i className="fas fa-code" />
              </div>
              <div style={styles.cardTitle}>Cheat Developers</div>
              <div style={styles.cardDesc}>
                You want a reliable, ready-made anticheat bypass without having to reverse-engineer
                kernel drivers, maintain injected DLLs, or worry about signature detection. RailRip is
                a fully server-side, drop-in alternative to detectable Win32 API hacks — the entire bypass
                layer runs in our cloud. You just write your exploit or hack logic against our API. Ship faster, update less.
              </div>

              <div style={styles.warningBox}>
                <div style={styles.warningTitle as React.CSSProperties}>
                  <span style={{ marginRight: '4px' }}>⚠️</span> Inherent network delay
                </div>
                <div style={styles.warningDesc}>
                  Because all traffic routes through the cloud, expect 10-30ms
                  additional latency. Best suited for cheats where sub-10ms reaction time isn't critical.
                </div>
              </div>

              <div style={styles.tagWrap}>
                <div style={styles.tagLabel as React.CSSProperties}>
                  Works against
                </div>
                <div style={styles.tagList as React.CSSProperties}>
                  {antiCheats.map((ac) => (
                    <span key={ac} style={styles.tag}>
                      <span style={{ color: 'var(--green)' }}>{'\u2713'}</span>
                      {ac}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Right card: Plug-and-Play Integration */}
          <ScrollReveal direction="right">
            <div style={styles.card}>
              <div style={styles.cardIcon}>
                <i className="fas fa-plug" />
              </div>
              <div style={styles.cardTitle}>Plug-and-Play Integration</div>
              <div style={{ ...styles.cardDesc, marginBottom: '16px' }}>
                Effortless migration for commonly used Win32 APIs and popular packet sniffing libraries.
              </div>

              <div className="code-editor">
                <div className="code-titlebar">
                  <span className="code-dot red" />
                  <span className="code-dot yellow" />
                  <span className="code-dot green" />
                  <span className="code-filename">bot.py — drop-in replacements</span>
                </div>
                <div
                  className="code-body"
                  style={{ minHeight: 'auto', padding: '16px 20px' }}
                >
                  {/* Comment */}
                  <div className="line typed">
                    <span className="code-comment"># Swap the namespace — your code stays the same</span>
                  </div>
                  {/* Blank */}
                  <div className="line typed">&nbsp;</div>
                  {/* import win32api/railrip.win32 as win32 */}
                  <div className="line typed">
                    <span className="plug-swap-line" ref={line1Ref}>
                      <span className="code-keyword">import </span>
                      <span
                        className={
                          showRailrip
                            ? 'plug-swap-module plug-swap-railrip'
                            : 'plug-swap-module'
                        }
                      >
                        {mod1}
                      </span>
                      <span className="code-keyword"> as </span>
                      <span className="code-variable">win32</span>
                    </span>
                  </div>
                  {/* import scapy.all/railrip.scapy as scapy */}
                  <div className="line typed">
                    <span className="plug-swap-line" ref={line2Ref}>
                      <span className="code-keyword">import </span>
                      <span
                        className={
                          showRailrip
                            ? 'plug-swap-module plug-swap-railrip'
                            : 'plug-swap-module'
                        }
                      >
                        {mod2}
                      </span>
                      <span className="code-keyword"> as </span>
                      <span className="code-variable">scapy</span>
                    </span>
                  </div>
                  {/* Blank */}
                  <div className="line typed">&nbsp;</div>
                  {/* Comment */}
                  <div className="line typed">
                    <span className="code-comment"># Your existing code runs completely unchanged:</span>
                  </div>
                  {/* win32.SendMessage(...) */}
                  <div className="line typed">
                    <span className="code-variable">win32</span>.
                    <span className="code-function">SendMessage</span>(
                    <span className="code-variable">hwnd</span>,{' '}
                    <span className="code-variable">WM_KEYDOWN</span>,{' '}
                    <span className="code-variable">VK_W</span>,{' '}
                    <span className="code-number">0</span>)
                  </div>
                  {/* Blank */}
                  <div className="line typed">&nbsp;</div>
                  {/* def process_packet(pkt): */}
                  <div className="line typed">
                    <span className="code-keyword">def </span>
                    <span className="code-function">process_packet</span>(
                    <span className="code-variable">pkt</span>):
                  </div>
                  {/* print(pkt.summary()) */}
                  <div className="line typed">
                    {'    '}<span className="code-variable">print</span>(
                    <span className="code-variable">pkt</span>.
                    <span className="code-function">summary</span>())
                  </div>
                  {/* scapy.sniff(...) */}
                  <div className="line typed">
                    <span className="code-variable">scapy</span>.
                    <span className="code-function">sniff</span>(
                    <span className="code-variable">prn</span>=
                    <span className="code-variable">process_packet</span>,{' '}
                    <span className="code-variable">count</span>=
                    <span className="code-number">10</span>)
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          #audience div[style*="grid-template-columns"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  )
}

import ScrollReveal from '../ScrollReveal'

const styles = {
  bgSecondary: {
    background: 'var(--bg-secondary)',
  } as React.CSSProperties,
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '48px',
    marginTop: '48px',
    alignItems: 'start',
  } as React.CSSProperties,
  diagramWrap: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0',
  } as React.CSSProperties,
  diagramBox: {
    padding: '18px 28px',
    borderRadius: '12px',
    background: 'var(--bg-card)',
    border: '1.5px solid var(--border)',
    textAlign: 'center',
    fontWeight: 700,
    fontSize: '0.9rem',
    color: 'var(--text-primary)',
    width: '100%',
    maxWidth: '260px',
  } as React.CSSProperties,
  userBox: {
    borderColor: 'var(--green)',
    boxShadow: '0 0 20px rgba(74,222,128,0.1)',
  } as React.CSSProperties,
  cloudBox: {
    borderColor: 'var(--accent)',
    boxShadow: '0 0 20px rgba(255,107,53,0.1)',
  } as React.CSSProperties,
  gameBox: {
    borderColor: 'var(--blue)',
    boxShadow: '0 0 20px rgba(96,165,250,0.1)',
  } as React.CSSProperties,
  arrow: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '2px',
    padding: '8px 0',
    color: 'var(--text-muted)',
    fontSize: '0.72rem',
    fontWeight: 600,
    letterSpacing: '0.5px',
    textTransform: 'uppercase',
  } as React.CSSProperties,
  arrowIcon: {
    fontSize: '1.2rem',
    color: 'var(--text-muted)',
    lineHeight: 1,
  } as React.CSSProperties,
  featureGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
    marginTop: '28px',
  } as React.CSSProperties,
  featureCard: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: '12px',
    padding: '20px',
  } as React.CSSProperties,
  featureIcon: {
    fontSize: '1.3rem',
    marginBottom: '10px',
    color: 'var(--accent)',
  } as React.CSSProperties,
  featureTitle: {
    fontWeight: 700,
    fontSize: '0.9rem',
    color: 'var(--text-primary)',
    marginBottom: '6px',
  } as React.CSSProperties,
  featureDesc: {
    fontSize: '0.78rem',
    color: 'var(--text-muted)',
    lineHeight: 1.5,
  } as React.CSSProperties,
  subtitle: {
    fontSize: '1.1rem',
    color: 'var(--text-secondary)',
    maxWidth: '600px',
    lineHeight: 1.7,
  } as React.CSSProperties,
  boxSub: {
    fontSize: '0.72rem',
    color: 'var(--text-muted)',
    fontWeight: 400,
    marginTop: '4px',
  } as React.CSSProperties,
  bibWrap: {
    marginTop: '18px',
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    lineHeight: 1.7,
  } as React.CSSProperties,
  bibLabel: {
    marginBottom: '6px',
  } as React.CSSProperties,
  bibLink: {
    display: 'block',
    maxWidth: '520px',
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: '10px',
    padding: '14px 18px',
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.78rem',
    color: 'var(--text-secondary)',
    lineHeight: 1.8,
    transition: 'border-color 0.3s',
    textDecoration: 'none',
  } as React.CSSProperties,
}

const features = [
  {
    icon: 'fas fa-satellite-dish',
    title: 'Traffic Rerouting',
    desc: 'Automatic VPN tunneling and network rerouting for seamless packet flow.',
  },
  {
    icon: 'fas fa-box-open',
    title: 'Packet Management',
    desc: 'Intercept, inspect, and manipulate game network packets in real time.',
  },
  {
    icon: 'fas fa-mouse',
    title: 'Input Injection',
    desc: 'Mouse & keyboard input manipulation sent back to the user\'s game client.',
  },
  {
    icon: 'fas fa-video',
    title: 'Video Streaming',
    desc: 'Receive the game\'s video stream for computer vision and analysis.',
  },
]

export default function ResultSection() {
  return (
    <section className="section" id="result">
      <div className="container">
        <ScrollReveal>
          <p className="section-label">The Result</p>
          <h2 className="section-title">
            Zero footprint. <span className="highlight">Full control.</span>
          </h2>
          <p style={styles.subtitle}>
            The end user never runs any illegitimate software on their machine.
            All cheat logic executes in our cloud — completely invisible to any anticheat.
          </p>
          <div style={styles.bibWrap}>
            <p style={styles.bibLabel}>
              <i className="fas fa-graduation-cap" style={{ color: 'var(--accent)', marginRight: '6px' }} />
              Backed by academic research:
            </p>
            <a
              href="https://repozitorij.upr.si/IzpisGradiva.php?id=18642"
              target="_blank"
              rel="noopener noreferrer"
              style={styles.bibLink}
            >
              <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Poličar, K. J.</span> (2022).{' '}
              <span style={{ fontStyle: 'italic', color: 'var(--accent)' }}>
                Exploiting third-party software to bypass anti-cheat detection systems through network-driven development.
              </span>
              <br />
              Diploma thesis. University of Primorska, FAMNIT, Koper.
            </a>
          </div>
        </ScrollReveal>

        <div style={styles.grid}>
          <ScrollReveal direction="left">
            <div style={styles.diagramWrap}>
              {/* User's Machine */}
              <div
                className="diagram-box user-box"
                style={{ ...styles.diagramBox, ...styles.userBox }}
              >
                <i className="fas fa-desktop" style={{ marginRight: '6px' }} />
                User's Machine
                <div style={styles.boxSub}>Game client + TightVNC server + EasyAntiCheat</div>
              </div>

              {/* Arrow down: VPN tunnel */}
              <div className="diagram-arrow-bi" style={styles.arrow}>
                <span style={styles.arrowIcon}>{'\u2195'}</span>
                <span>VPN tunnel + VNC input</span>
              </div>

              {/* RailRip Cloud */}
              <div
                className="diagram-box cloud-box"
                style={{ ...styles.diagramBox, ...styles.cloudBox }}
              >
                <i className="fas fa-cloud" style={{ marginRight: '6px', color: 'var(--accent)' }} />
                <span style={{ color: 'var(--accent)' }}>RailRip</span> Cloud
                <div style={styles.boxSub}>Your cheat software + packet sniffer + TightVNC client</div>
              </div>

              {/* Arrow down: Game traffic */}
              <div className="diagram-arrow-bi" style={styles.arrow}>
                <span style={styles.arrowIcon}>{'\u2195'}</span>
                <span>Game traffic (rerouted)</span>
              </div>

              {/* Game Server */}
              <div
                className="diagram-box game-box"
                style={{ ...styles.diagramBox, ...styles.gameBox }}
              >
                <i className="fas fa-globe" style={{ marginRight: '6px' }} />
                Game Server
                <div style={styles.boxSub}>All traffic passes through RailRip — fully transparent</div>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="right">
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '16px' }}>
              We handle the hard parts
            </h3>
            <p
              style={{
                fontSize: '1rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.8,
                marginBottom: '24px',
              }}
            >
              RailRip provides reverse-engineered networking protocols for VNC software interaction.
              We manage traffic rerouting, packet management, mouse &amp; keyboard input manipulation,
              and video stream delivery — so you can focus purely on your cheat logic. Your exploit or
              hack runs <strong style={{ color: 'var(--text-primary)' }}>server-side</strong> in our
              cloud — no injected DLLs, no kernel-level drivers, no detectable Win32 API calls.
            </p>
            <p
              style={{
                color: 'var(--text-secondary)',
                lineHeight: 1.8,
                marginBottom: '32px',
              }}
            >
              Users can also <strong style={{ color: 'var(--text-primary)' }}>bring their own hardware</strong> —
              in that case, we stream all necessary data directly to their servers, giving full flexibility on deployment.
            </p>
            <div style={styles.featureGrid}>
              {features.map((f, i) => (
                <div key={i} style={styles.featureCard}>
                  <div style={styles.featureIcon}>
                    <i className={f.icon} />
                  </div>
                  <div style={styles.featureTitle}>{f.title}</div>
                  <div style={styles.featureDesc}>{f.desc}</div>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          #result .container > div[style] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  )
}

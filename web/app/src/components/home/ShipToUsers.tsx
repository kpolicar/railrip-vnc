import ScrollReveal from '../ScrollReveal'

const styles = {
  section: {
    background: 'var(--bg-secondary)',
  } as React.CSSProperties,
  stepsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '32px',
    marginTop: '48px',
  } as React.CSSProperties,
  stepCard: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: '16px',
    padding: '32px 28px',
    height: '100%',
    textAlign: 'center',
  } as React.CSSProperties,
  stepIcon: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '56px',
    height: '56px',
    borderRadius: '14px',
    background: 'rgba(255,107,53,0.1)',
    border: '1px solid rgba(255,107,53,0.25)',
    color: 'var(--accent)',
    fontSize: '1.4rem',
    marginBottom: '20px',
  } as React.CSSProperties,
  stepTitle: {
    fontSize: '1.15rem',
    fontWeight: 700,
    color: 'var(--text-primary)',
    marginBottom: '10px',
  } as React.CSSProperties,
  stepDesc: {
    fontSize: '0.88rem',
    color: 'var(--text-secondary)',
    lineHeight: 1.7,
    marginBottom: '16px',
  } as React.CSSProperties,
  badgeWrap: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    justifyContent: 'center',
  } as React.CSSProperties,
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '5px 12px',
    borderRadius: '100px',
    fontSize: '0.75rem',
    fontWeight: 600,
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    color: 'var(--text-secondary)',
  } as React.CSSProperties,
  badgeAccent: {
    background: 'rgba(255,107,53,0.08)',
    border: '1px solid rgba(255,107,53,0.2)',
    color: 'var(--accent)',
  } as React.CSSProperties,
}

const steps = [
  {
    icon: 'fas fa-download',
    title: 'Download a VNC Client',
    desc: 'Users install any supported VNC client to connect to the cloud session where your cheat runs.',
    badges: [
      { label: 'TeamViewer', accent: false },
      { label: 'AnyDesk', accent: false },
      { label: 'TightVNC', accent: false },
    ],
  },
  {
    icon: 'fas fa-shield-halved',
    title: 'Auto-Configure VPN',
    desc: 'Windows users are automatically configured with a built-in VPN connection to our servers, rerouting all game traffic transparently.',
    badges: [{ label: 'Windows Built-in VPN', accent: false }],
  },
  {
    icon: 'fas fa-scroll',
    title: 'Installation Scripts',
    desc: 'We provide fully open-source installation scripts that you can ship to your users. They auto-configure the VNC client to connect to our service — inspect and modify them freely.',
    badges: [],
  },
]

export default function ShipToUsers() {
  return (
    <section className="section" id="ship-to-users" style={styles.section}>
      <div className="container">
        <ScrollReveal>
          <div style={{ textAlign: 'center' }}>
            <p className="section-label">Ship to Users</p>
            <h2 className="section-title">
              Getting your users <span className="highlight">connected</span>
            </h2>
            <p className="section-subtitle" style={{ margin: '0 auto' }}>
              Your end users just need a VNC client and an internet connection.
              We provide open-source installation scripts you can ship alongside your product.
            </p>
          </div>
        </ScrollReveal>

        <div style={styles.stepsGrid}>
          {steps.map((step, i) => (
            <ScrollReveal
              key={i}
              style={{ '--i': i } as React.CSSProperties}
            >
              <div style={styles.stepCard as React.CSSProperties}>
                <div style={styles.stepIcon}>
                  <i className={step.icon} />
                </div>
                <div style={styles.stepTitle}>{step.title}</div>
                <div style={styles.stepDesc}>{step.desc}</div>
                {step.badges.length > 0 && (
                  <div style={styles.badgeWrap as React.CSSProperties}>
                    {step.badges.map((b) => (
                      <span
                        key={b.label}
                        style={{
                          ...styles.badge,
                          ...(b.accent ? styles.badgeAccent : {}),
                        }}
                      >
                        {b.label}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          #ship-to-users div[style*="grid-template-columns"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  )
}

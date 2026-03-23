import ScrollReveal from '../ScrollReveal'

const styles = {
  section: {
    background: 'var(--bg-secondary)',
  } as React.CSSProperties,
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
    overflow: 'hidden',
  } as React.CSSProperties,
  visual: {
    position: 'relative',
    height: '180px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  } as React.CSSProperties,
  visualOverlay: {
    position: 'absolute',
    inset: 0,
    background:
      'linear-gradient(180deg, transparent 0%, rgba(17,17,34,0.9) 100%)',
    zIndex: 1,
  } as React.CSSProperties,
  visualBg: {
    position: 'absolute',
    inset: 0,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    opacity: 0.3,
    filter: 'blur(1px)',
  } as React.CSSProperties,
  visualTitle: {
    position: 'relative',
    zIndex: 2,
    fontSize: '1.8rem',
    fontWeight: 900,
    letterSpacing: '-1px',
    color: 'var(--text-primary)',
  } as React.CSSProperties,
  cardBody: {
    padding: '28px 28px 32px',
  } as React.CSSProperties,
  cardMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '14px',
  } as React.CSSProperties,
  cardLink: {
    fontSize: '0.8rem',
    color: 'var(--accent)',
    fontWeight: 600,
  } as React.CSSProperties,
  cardGame: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    background: 'var(--bg-secondary)',
    padding: '3px 10px',
    borderRadius: '100px',
    border: '1px solid var(--border)',
  } as React.CSSProperties,
  cardDesc: {
    fontSize: '0.88rem',
    color: 'var(--text-secondary)',
    lineHeight: 1.7,
    marginBottom: '18px',
  } as React.CSSProperties,
  techWrap: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginBottom: '18px',
  } as React.CSSProperties,
  techTag: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '5px 12px',
    borderRadius: '100px',
    fontSize: '0.73rem',
    fontWeight: 600,
    background: 'rgba(255,107,53,0.08)',
    border: '1px solid rgba(255,107,53,0.2)',
    color: 'var(--accent)',
  } as React.CSSProperties,
  statsRow: {
    display: 'flex',
    gap: '24px',
  } as React.CSSProperties,
  stat: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  } as React.CSSProperties,
  statValue: {
    fontSize: '1.3rem',
    fontWeight: 800,
    color: 'var(--green)',
    fontFamily: "'JetBrains Mono', monospace",
  } as React.CSSProperties,
  statLabel: {
    fontSize: '0.7rem',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  } as React.CSSProperties,
}

const caseStudies = [
  {
    name: 'OryxBot',
    url: 'oryxbot.com',
    game: 'Albion Online',
    desc: 'A fully automated trade mission bot for Albion Online. Uses packet sniffing to read market data and trade routes, then injects mouse inputs to navigate the game world and execute trades.',
    tech: ['Packet Sniffing', 'Mouse Injection'],
    stats: [
      { value: '24/7', label: 'Uptime' },
      { value: '0', label: 'Detections' },
    ],
    bgColor: 'rgba(255,107,53,0.05)',
    accentColor: 'var(--accent)',
  },
  {
    name: 'Inkybot',
    url: 'inkybot.me',
    game: 'Dofus',
    desc: 'A maging bot for Dofus that uses computer vision to read item stats and rune results from the screen, then sends precise mouse inputs to automate the maging process.',
    tech: ['Computer Vision', 'Mouse Injection'],
    stats: [
      { value: '24/7', label: 'Uptime' },
      { value: '0', label: 'Detections' },
    ],
    bgColor: 'rgba(96,165,250,0.05)',
    accentColor: 'var(--accent)',
  },
]

export default function CaseStudy() {
  return (
    <section className="section" id="case-studies" style={styles.section}>
      <div className="container">
        <ScrollReveal>
          <p className="section-label">Case Studies</p>
          <h2 className="section-title">
            Proven in <span className="highlight">production.</span>
          </h2>
          <p className="section-subtitle">
            Real projects built on RailRip, running in production with zero
            detections.
          </p>
        </ScrollReveal>

        <div style={styles.grid}>
          {caseStudies.map((cs, i) => (
            <ScrollReveal
              key={cs.name}
              direction={i === 0 ? 'left' : 'right'}
            >
              <div style={styles.card}>
                {/* Visual header */}
                <div
                  style={{
                    ...styles.visual,
                    background: cs.bgColor,
                  }}
                >
                  <div style={styles.visualOverlay as React.CSSProperties} />
                  <div
                    style={{
                      ...(styles.visualBg as React.CSSProperties),
                      backgroundImage: `url(https://${cs.url}/og-image.png)`,
                    }}
                  />
                  <span
                    style={{
                      ...styles.visualTitle,
                      color: cs.accentColor,
                    }}
                  >
                    {cs.name}
                  </span>
                </div>

                {/* Body */}
                <div style={styles.cardBody}>
                  <div style={styles.cardMeta}>
                    <a
                      href={`https://${cs.url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={styles.cardLink}
                    >
                      {cs.url} &rarr;
                    </a>
                    <span style={styles.cardGame}>{cs.game}</span>
                  </div>

                  <div style={styles.cardDesc}>{cs.desc}</div>

                  <div style={styles.techWrap}>
                    {cs.tech.map((t) => (
                      <span key={t} style={styles.techTag}>
                        {t}
                      </span>
                    ))}
                  </div>

                  <div style={styles.statsRow}>
                    {cs.stats.map((s) => (
                      <div
                        key={s.label}
                        style={styles.stat as React.CSSProperties}
                      >
                        <span style={styles.statValue}>{s.value}</span>
                        <span
                          style={styles.statLabel as React.CSSProperties}
                        >
                          {s.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          #case-studies div[style*="grid-template-columns"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  )
}

import ScrollReveal from '../ScrollReveal'

const styles = {
  subsectionLabel: {
    fontSize: '0.78rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '2px',
    color: 'var(--text-muted)',
    marginBottom: '20px',
    marginTop: '48px',
  } as React.CSSProperties,
  grid3: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '24px',
  } as React.CSSProperties,
  grid2: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '24px',
  } as React.CSSProperties,
  card: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: '16px',
    padding: '28px 24px',
    transition: 'border-color 0.2s, box-shadow 0.2s',
  } as React.CSSProperties,
  cardIcon: {
    fontSize: '1.8rem',
    marginBottom: '16px',
  } as React.CSSProperties,
  cardTitle: {
    fontSize: '1.05rem',
    fontWeight: 700,
    color: 'var(--text-primary)',
    marginBottom: '10px',
  } as React.CSSProperties,
  cardDesc: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    lineHeight: 1.7,
  } as React.CSSProperties,
  cardTag: {
    display: 'inline-block',
    padding: '3px 10px',
    borderRadius: '100px',
    fontSize: '0.7rem',
    fontWeight: 600,
    marginTop: '12px',
    background: 'rgba(255,107,53,0.08)',
    border: '1px solid rgba(255,107,53,0.2)',
    color: 'var(--accent)',
  } as React.CSSProperties,
}

const infoSources = [
  {
    icon: '\u{1F4E1}',
    title: 'Network Packets',
    desc: 'Intercept and read all game network traffic in real-time. Parse protocols, extract positions, inventories, and game state.',
    tag: 'TCP / UDP',
  },
  {
    icon: '\u{1F3AC}',
    title: 'Video/Image Stream',
    desc: 'Live video feed of the game screen. Run computer vision, OCR, object detection, or pixel analysis pipelines.',
    tag: 'Frames / Screenshots',
  },
  {
    icon: '\u{1F50A}',
    title: 'Audio Stream',
    desc: 'Capture game audio for analysis. Detect sound cues, footsteps, voice chat, or any audio-based triggers.',
    tag: 'PCM / Encoded',
  },
]

const interactionMethods = [
  {
    icon: '\u{1F4E6}',
    title: 'Packet Manipulation',
    desc: 'Modify outgoing packets, inject custom packets, or drop specific traffic. Full control over the network layer.',
    tag: 'Read / Write / Inject',
  },
  {
    icon: '\u{1F5B1}\uFE0F',
    title: 'Mouse & Keyboard Input',
    desc: 'Send mouse clicks, movements, and keyboard inputs through VNC. Indistinguishable from real user input at the OS level.',
    tag: 'VNC Protocol',
  },
]

export default function UseCases() {
  return (
    <section className="section" id="use-cases">
      <div className="container">
        <ScrollReveal>
          <p className="section-label">Capabilities</p>
          <h2 className="section-title">
            Three sources.{' '}
            <span className="highlight">Endless possibilities.</span>
          </h2>
          <p className="section-subtitle">
            Combine information sources with interaction methods to build
            anything from simple bots to sophisticated game automation.
          </p>
        </ScrollReveal>

        {/* Information Sources */}
        <ScrollReveal>
          <div style={styles.subsectionLabel as React.CSSProperties}>
            Information Sources
          </div>
        </ScrollReveal>
        <div style={styles.grid3}>
          {infoSources.map((s, i) => (
            <ScrollReveal
              key={s.title}
              style={{ '--i': i } as React.CSSProperties}
            >
              <div style={styles.card}>
                <div style={styles.cardIcon}>{s.icon}</div>
                <div style={styles.cardTitle}>{s.title}</div>
                <div style={styles.cardDesc}>{s.desc}</div>
                <span style={styles.cardTag}>{s.tag}</span>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {/* Interaction Methods */}
        <ScrollReveal>
          <div
            style={{
              ...(styles.subsectionLabel as React.CSSProperties),
              marginTop: '40px',
            }}
          >
            Interaction Methods
          </div>
        </ScrollReveal>
        <div style={styles.grid2}>
          {interactionMethods.map((m, i) => (
            <ScrollReveal
              key={m.title}
              style={{ '--i': i } as React.CSSProperties}
            >
              <div style={styles.card}>
                <div style={styles.cardIcon}>{m.icon}</div>
                <div style={styles.cardTitle}>{m.title}</div>
                <div style={styles.cardDesc}>{m.desc}</div>
                <span style={styles.cardTag}>{m.tag}</span>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          #use-cases div[style*="repeat(3"] {
            grid-template-columns: 1fr !important;
          }
          #use-cases div[style*="repeat(2"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  )
}

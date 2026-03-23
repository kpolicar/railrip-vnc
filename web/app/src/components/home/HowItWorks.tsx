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
    position: 'relative',
  } as React.CSSProperties,
  stepNumber: {
    fontSize: '3rem',
    fontWeight: 900,
    color: 'var(--accent)',
    opacity: 0.15,
    lineHeight: 1,
    marginBottom: '16px',
    fontFamily: "'JetBrains Mono', monospace",
  } as React.CSSProperties,
  stepTitle: {
    fontSize: '1.2rem',
    fontWeight: 700,
    color: 'var(--text-primary)',
    marginBottom: '12px',
  } as React.CSSProperties,
  stepDesc: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    lineHeight: 1.7,
  } as React.CSSProperties,
  apiTagWrap: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginTop: '16px',
  } as React.CSSProperties,
  apiTag: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 14px',
    borderRadius: '100px',
    fontSize: '0.75rem',
    fontWeight: 600,
    background: 'rgba(255,107,53,0.08)',
    border: '1px solid rgba(255,107,53,0.2)',
    color: 'var(--accent)',
  } as React.CSSProperties,
  stepLine: {
    position: 'absolute',
    top: '50%',
    right: '-17px',
    width: '34px',
    height: '2px',
    background: 'var(--border)',
  } as React.CSSProperties,
}

const apiTags = [
  'Packet Stream',
  'Video/Image Stream',
  'Audio Stream',
  'Input Injection',
]

const steps = [
  {
    num: '01',
    title: 'Deploy Your Software',
    desc: 'Upload your bot, cheat, or analysis tool to the RailRip cloud. It runs in an isolated container separate from the game.',
  },
  {
    num: '02',
    title: 'Subscribe to Events',
    desc: 'Choose which data streams you need. Subscribe to real-time packet flows, video frames, audio, or all of them at once.',
    tags: apiTags,
  },
  {
    num: '03',
    title: 'React & Interact',
    desc: 'Process the incoming data and respond: inject packets, send mouse/keyboard inputs, or manipulate game traffic on the fly.',
  },
]

export default function HowItWorks() {
  return (
    <section className="section" id="how-it-works" style={styles.section}>
      <div className="container">
        <ScrollReveal>
          <p className="section-label">How It Works</p>
          <h2 className="section-title">
            Three steps to <span className="highlight">undetectable</span>{' '}
            automation.
          </h2>
          <p className="section-subtitle">
            From deployment to interaction, everything stays in the cloud.
          </p>
        </ScrollReveal>

        <div style={styles.stepsGrid}>
          {steps.map((step, i) => (
            <ScrollReveal
              key={step.num}
              style={{ '--i': i } as React.CSSProperties}
            >
              <div style={styles.stepCard as React.CSSProperties}>
                <div style={styles.stepNumber}>{step.num}</div>
                <div style={styles.stepTitle}>{step.title}</div>
                <div style={styles.stepDesc}>{step.desc}</div>
                {step.tags && (
                  <div className="api-tag-wrap" style={styles.apiTagWrap}>
                    {step.tags.map((tag) => (
                      <span key={tag} className="api-tag" style={styles.apiTag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                {i < steps.length - 1 && (
                  <div style={styles.stepLine as React.CSSProperties} />
                )}
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          #how-it-works div[style*="grid-template-columns"] {
            grid-template-columns: 1fr !important;
          }
          #how-it-works div[style*="right: -17px"] {
            display: none !important;
          }
        }
      `}</style>
    </section>
  )
}

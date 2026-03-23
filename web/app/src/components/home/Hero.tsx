import { Link } from 'react-router-dom'
import TryItWidget from './TryItWidget'

export default function Hero() {
  return (
    <section
      className="hero"
      id="hero"
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0px 40px 80px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        className="hero-bg"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(255,107,53,0.08) 0%, transparent 70%), radial-gradient(ellipse 60% 40% at 80% 100%, rgba(255,215,0,0.05) 0%, transparent 60%)',
          pointerEvents: 'none',
        }}
      />
      <div
        className="hero-grid"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          maskImage:
            'radial-gradient(ellipse 70% 50% at 50% 50%, black 30%, transparent 100%)',
          pointerEvents: 'none',
        }}
      />

      <div
        className="hero-inner"
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          alignItems: 'flex-start',
          gap: '60px',
          maxWidth: '1280px',
          width: '100%',
        }}
      >
        {/* Left: marketing copy */}
        <div
          className="hero-left"
          style={{
            flex: 1,
            minWidth: 0,
            textAlign: 'left',
            paddingTop: '12px',
          }}
        >
          <div
            className="hero-badge"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: 'rgba(255,107,53,0.1)',
              border: '1px solid rgba(255,107,53,0.2)',
              padding: '6px 16px',
              borderRadius: '100px',
              fontSize: '0.8rem',
              fontWeight: 600,
              color: 'var(--accent)',
              marginBottom: '32px',
              animation: 'badgePulse 3s ease-in-out infinite',
            }}
          >
            <i className="fas fa-bolt" /> Now in Public Beta
          </div>

          <h1
            style={{
              fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
              fontWeight: 900,
              lineHeight: 1.1,
              letterSpacing: '-2px',
              marginBottom: '16px',
            }}
          >
            Bypass{' '}
            <span
              style={{
                color: 'var(--accent)',
                fontStyle: 'italic',
                position: 'relative',
              }}
            >
              every
              <span
                style={{
                  content: "''",
                  position: 'absolute',
                  bottom: '4px',
                  left: '-4px',
                  right: '-4px',
                  height: '6px',
                  background: 'var(--accent)',
                  opacity: 0.25,
                  borderRadius: '3px',
                }}
              />
            </span>{' '}
            anticheat
            <br />
            from the cloud.
          </h1>

          <p
            style={{
              fontSize: 'clamp(1rem, 2vw, 1.25rem)',
              color: 'var(--text-secondary)',
              fontWeight: 400,
              lineHeight: 1.6,
            }}
          >
            Build hacks, exploits, aimbots, and game bots — no injected DLLs, no
            kernel drivers. Reverse-engineered VNC protocols. One API. Zero
            footprint on the end user's machine.
          </p>

          <div
            className="hero-buttons"
            style={{
              display: 'flex',
              gap: '16px',
              flexWrap: 'wrap',
              marginTop: '32px',
            }}
          >
            <Link
              to="/register"
              className="btn btn-primary"
              style={{
                padding: '14px 32px',
                borderRadius: '12px',
                fontWeight: 600,
                fontSize: '0.95rem',
                border: 'none',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'var(--accent)',
                color: '#fff',
                boxShadow: '0 4px 20px rgba(255,107,53,0.3)',
                textDecoration: 'none',
              }}
            >
              Start for Free &rarr;
            </Link>
            <button
              className="btn btn-outline"
              style={{
                padding: '14px 32px',
                borderRadius: '12px',
                fontWeight: 600,
                fontSize: '0.95rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'transparent',
                color: 'var(--text-primary)',
                border: '1.5px solid var(--border)',
                fontFamily: 'inherit',
              }}
              onClick={() =>
                document
                  .getElementById('how-it-works')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              See How It Works
            </button>
          </div>
        </div>

        {/* Right: TryIt widget */}
        <div
          className="hero-right"
          style={{ flex: '0 0 640px', minWidth: 0, marginTop: '80px' }}
        >
          <TryItWidget />
        </div>
      </div>

      {/* Responsive: stack on mobile */}
      <style>{`
        @media (max-width: 900px) {
          .hero { padding: 80px 20px 60px !important; }
          .hero-inner { flex-direction: column !important; gap: 40px !important; }
          .hero-left { text-align: center !important; }
          .hero-buttons { justify-content: center; }
          .hero-right { flex: 1 1 100% !important; width: 100% !important; margin-top: 0 !important; }
        }
      `}</style>
    </section>
  )
}

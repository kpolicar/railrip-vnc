import { Link } from 'react-router-dom'
import SimpleNav from '../components/SimpleNav'
import TrainLogo from '../components/TrainLogo'

export default function DocsPage() {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-primary)',
        color: 'var(--text-primary)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Ambient background glow */}
      <div
        style={{
          position: 'fixed',
          top: '-20%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '60%',
          height: '60%',
          background:
            'radial-gradient(ellipse, rgba(255,107,53,0.04) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Background grid */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.01) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.01) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      {/* Nav - fixed position */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
        }}
      >
        <SimpleNav />
      </div>

      {/* Error container */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          textAlign: 'center',
          padding: '40px 24px',
          maxWidth: '600px',
        }}
      >
        {/* Error badge */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(248,113,113,0.1)',
            border: '1px solid rgba(248,113,113,0.25)',
            color: 'var(--red)',
            borderRadius: '100px',
            padding: '7px 18px',
            fontSize: '0.78rem',
            fontWeight: 600,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            marginBottom: '32px',
          }}
        >
          <i className="fas fa-lock" />
          Restricted Access
        </div>

        {/* Lock icon box */}
        <div
          style={{
            width: '80px',
            height: '80px',
            borderRadius: '20px',
            background: 'rgba(248,113,113,0.07)',
            border: '1px solid rgba(248,113,113,0.18)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2.2rem',
            color: 'var(--red)',
            margin: '0 auto 36px',
          }}
        >
          <i className="fas fa-lock" />
        </div>

        {/* 403 with blur glow */}
        <div
          style={{
            fontSize: 'clamp(6rem, 14vw, 9rem)',
            fontWeight: 900,
            letterSpacing: '-4px',
            lineHeight: 1,
            color: 'var(--text-primary)',
            position: 'relative',
            marginBottom: '8px',
          }}
        >
          <span
            style={{
              position: 'absolute',
              inset: 0,
              color: 'var(--accent)',
              filter: 'blur(32px)',
              opacity: 0.18,
              zIndex: -1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            aria-hidden="true"
          >
            403
          </span>
          403
        </div>

        {/* Title */}
        <div
          style={{
            fontSize: '1.4rem',
            fontWeight: 700,
            color: 'var(--text-primary)',
            marginBottom: '16px',
          }}
        >
          Documentation is for paying customers only
        </div>

        {/* Description */}
        <div
          style={{
            fontSize: '1rem',
            color: 'var(--text-secondary)',
            lineHeight: 1.7,
            marginBottom: '40px',
          }}
        >
          The{' '}
          <strong style={{ color: 'var(--text-primary)' }}>
            RailRip API documentation
          </strong>{' '}
          is exclusively available to active subscribers. Upgrade your plan to
          unlock full technical documentation, code samples, and integration
          guides.
        </div>

        {/* Action buttons */}
        <div
          style={{
            display: 'flex',
            gap: '14px',
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}
        >
          <Link
            to="/register"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: 'var(--accent)',
              color: '#fff',
              fontFamily: 'inherit',
              fontSize: '0.9rem',
              fontWeight: 700,
              padding: '13px 28px',
              borderRadius: '8px',
              textDecoration: 'none',
              border: 'none',
              cursor: 'pointer',
              transition: 'opacity 0.2s, box-shadow 0.2s',
              boxShadow: '0 4px 20px rgba(255,107,53,0.3)',
            }}
          >
            <i className="fas fa-bolt" />
            Get API Access
          </Link>
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: 'transparent',
              color: 'var(--text-secondary)',
              fontFamily: 'inherit',
              fontSize: '0.9rem',
              fontWeight: 600,
              padding: '12px 24px',
              borderRadius: '8px',
              textDecoration: 'none',
              border: '1px solid var(--border)',
              cursor: 'pointer',
              transition: 'color 0.2s, border-color 0.2s',
            }}
          >
            <i className="fas fa-house" />
            Learn More
          </Link>
        </div>
      </div>

      {/* Fixed train stripe at bottom */}
      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          height: '3px',
          background:
            'repeating-linear-gradient(90deg, var(--accent) 0, var(--accent) 24px, transparent 24px, transparent 32px)',
          opacity: 0.35,
        }}
      />
    </div>
  )
}

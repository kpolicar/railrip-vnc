import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import TrainLogo from '../components/TrainLogo'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showError, setShowError] = useState(false)
  const [shakeKey, setShakeKey] = useState(0)
  const [fieldError, setFieldError] = useState(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setShowError(false)
    setFieldError(false)
    setLoading(true)

    setTimeout(() => {
      setLoading(false)
      setFieldError(true)
      setShowError(true)
      setShakeKey((k) => k + 1)
    }, 1100)
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        minHeight: '100vh',
      }}
    >
      {/* LEFT PANEL */}
      <div
        className="login-left-panel"
        style={{
          background: 'var(--bg-secondary)',
          borderRight: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '40px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Radial glow */}
        <div
          style={{
            position: 'absolute',
            top: '-30%',
            left: '-20%',
            width: '80%',
            height: '80%',
            background:
              'radial-gradient(ellipse, rgba(255,107,53,0.06) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />
        {/* Grid background */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.012) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.012) 1px, transparent 1px)',
            backgroundSize: '50px 50px',
            pointerEvents: 'none',
          }}
        />

        {/* Logo */}
        <Link
          to="/"
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '1.5rem',
            fontWeight: 800,
            color: 'var(--text-primary)',
            textDecoration: 'none',
          }}
        >
          <TrainLogo />
          Rail<span style={{ color: 'var(--accent)' }}>Rip</span>
        </Link>

        {/* Content */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              fontSize: 'clamp(1.8rem, 3vw, 2.8rem)',
              fontWeight: 900,
              lineHeight: 1.15,
              letterSpacing: '-1px',
              marginBottom: '20px',
            }}
          >
            Your cloud.
            <br />
            Their{' '}
            <span style={{ color: 'var(--accent)', fontStyle: 'italic' }}>
              anticheat
            </span>
            .
            <br />
            Your win.
          </div>
          <p
            style={{
              color: 'var(--text-secondary)',
              fontSize: '1rem',
              lineHeight: 1.7,
              maxWidth: '380px',
              marginBottom: '36px',
            }}
          >
            Sign in to manage your API keys, monitor usage, view session logs,
            and configure your RailRip deployment.
          </p>
          <div
            style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
          >
            {[
              { icon: 'fas fa-key', text: 'API key management' },
              { icon: 'fas fa-chart-bar', text: 'Real-time session analytics' },
              { icon: 'fas fa-book', text: 'Full documentation access' },
            ].map((perk) => (
              <div
                key={perk.text}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  fontSize: '0.9rem',
                  color: 'var(--text-secondary)',
                }}
              >
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    background: 'rgba(255,107,53,0.1)',
                    border: '1px solid rgba(255,107,53,0.2)',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.9rem',
                    color: 'var(--accent)',
                    flexShrink: 0,
                  }}
                >
                  <i className={perk.icon} />
                </div>
                {perk.text}
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            fontSize: '0.78rem',
            color: 'var(--text-muted)',
          }}
        >
          &copy; 2025 RailRip &mdash;{' '}
          <Link to="/tos" style={{ color: 'inherit' }}>
            Terms
          </Link>{' '}
          &middot;{' '}
          <Link to="/privacy" style={{ color: 'inherit' }}>
            Privacy
          </Link>
        </div>

        {/* Train stripe */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '4px',
            background:
              'repeating-linear-gradient(90deg, var(--accent) 0, var(--accent) 24px, transparent 24px, transparent 32px)',
            opacity: 0.4,
          }}
        />
      </div>

      {/* RIGHT PANEL */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px',
          overflowY: 'auto',
        }}
      >
        <div style={{ width: '100%', maxWidth: '420px' }}>
          {/* Heading */}
          <div style={{ marginBottom: '8px' }}>
            <h1
              style={{
                fontSize: '1.9rem',
                fontWeight: 800,
                letterSpacing: '-0.5px',
                color: 'var(--text-primary)',
                marginBottom: '6px',
              }}
            >
              Welcome back
            </h1>
            <p
              style={{
                fontSize: '0.9rem',
                color: 'var(--text-secondary)',
                marginBottom: '36px',
              }}
            >
              Don't have an account?{' '}
              <Link
                to="/register"
                style={{
                  color: 'var(--accent)',
                  textDecoration: 'none',
                  fontWeight: 600,
                }}
              >
                Create one free &rarr;
              </Link>
            </p>
          </div>

          {/* Error alert */}
          {showError && (
            <div
              key={shakeKey}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                background: 'rgba(248,113,113,0.08)',
                border: '1px solid rgba(248,113,113,0.3)',
                borderRadius: '10px',
                padding: '14px 16px',
                marginBottom: '24px',
                fontSize: '0.88rem',
                color: 'var(--red)',
                lineHeight: 1.5,
                animation: 'shake 0.4s ease',
              }}
            >
              <i
                className="fas fa-circle-exclamation"
                style={{ marginTop: '1px', flexShrink: 0 }}
              />
              <span>
                Invalid credentials. Please check your email and password and
                try again.
              </span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} autoComplete="off" noValidate>
            {/* Email */}
            <div style={{ marginBottom: '20px' }}>
              <label
                htmlFor="login-email"
                style={{
                  display: 'block',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  marginBottom: '8px',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                }}
              >
                Email address
              </label>
              <div
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <i
                  className="fas fa-envelope"
                  style={{
                    position: 'absolute',
                    left: '14px',
                    color: 'var(--text-muted)',
                    fontSize: '0.85rem',
                    pointerEvents: 'none',
                    zIndex: 2,
                  }}
                />
                <input
                  type="email"
                  id="login-email"
                  name="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'var(--input-bg)',
                    border: `1px solid ${fieldError ? 'rgba(248,113,113,0.5)' : 'var(--input-border)'}`,
                    borderRadius: '10px',
                    padding: '13px 14px 13px 40px',
                    fontFamily: 'inherit',
                    fontSize: '0.95rem',
                    color: 'var(--text-primary)',
                    transition: 'border-color 0.2s, box-shadow 0.2s',
                    outline: 'none',
                    boxShadow: fieldError
                      ? '0 0 0 3px rgba(248,113,113,0.1)'
                      : 'none',
                  }}
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom: '20px' }}>
              <label
                htmlFor="login-password"
                style={{
                  display: 'block',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  marginBottom: '8px',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                }}
              >
                Password
              </label>
              <div
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <i
                  className="fas fa-lock"
                  style={{
                    position: 'absolute',
                    left: '14px',
                    color: 'var(--text-muted)',
                    fontSize: '0.85rem',
                    pointerEvents: 'none',
                    zIndex: 2,
                  }}
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="login-password"
                  name="password"
                  placeholder={'\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'var(--input-bg)',
                    border: `1px solid ${fieldError ? 'rgba(248,113,113,0.5)' : 'var(--input-border)'}`,
                    borderRadius: '10px',
                    padding: '13px 14px 13px 40px',
                    fontFamily: 'inherit',
                    fontSize: '0.95rem',
                    color: 'var(--text-primary)',
                    transition: 'border-color 0.2s, box-shadow 0.2s',
                    outline: 'none',
                    boxShadow: fieldError
                      ? '0 0 0 3px rgba(248,113,113,0.1)'
                      : 'none',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  title="Toggle password visibility"
                  style={{
                    position: 'absolute',
                    right: '14px',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    padding: '4px',
                    transition: 'color 0.2s',
                    zIndex: 2,
                  }}
                >
                  <i
                    className={
                      showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'
                    }
                  />
                </button>
              </div>
            </div>

            {/* Remember me + Forgot */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px',
              }}
            >
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '0.85rem',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  userSelect: 'none',
                }}
              >
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  style={{
                    width: '16px',
                    height: '16px',
                    accentColor: 'var(--accent)',
                    cursor: 'pointer',
                  }}
                />
                Remember me
              </label>
              <a
                href="#"
                style={{
                  fontSize: '0.85rem',
                  color: 'var(--accent)',
                  textDecoration: 'none',
                  fontWeight: 600,
                }}
              >
                Forgot password?
              </a>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                background: 'var(--accent)',
                color: '#fff',
                fontFamily: 'inherit',
                fontSize: '1rem',
                fontWeight: 700,
                padding: '15px 24px',
                borderRadius: '10px',
                border: 'none',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'opacity 0.2s, box-shadow 0.2s',
                boxShadow: '0 4px 20px rgba(255,107,53,0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                position: 'relative',
                overflow: 'hidden',
                opacity: loading ? 0.6 : 1,
              }}
            >
              {loading && (
                <div
                  style={{
                    width: '18px',
                    height: '18px',
                    border: '2px solid rgba(255,255,255,0.3)',
                    borderTopColor: '#fff',
                    borderRadius: '50%',
                    animation: 'spin 0.7s linear infinite',
                  }}
                />
              )}
              <span style={{ opacity: loading ? 0.7 : 1 }}>
                {loading ? 'Signing in\u2026' : 'Sign In \u2192'}
              </span>
            </button>
          </form>

          {/* Divider */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              margin: '28px 0',
              color: 'var(--text-muted)',
              fontSize: '0.8rem',
            }}
          >
            <span
              style={{ flex: 1, height: '1px', background: 'var(--border)' }}
            />
            or
            <span
              style={{ flex: 1, height: '1px', background: 'var(--border)' }}
            />
          </div>

          {/* Signup link */}
          <div
            style={{
              textAlign: 'center',
              fontSize: '0.88rem',
              color: 'var(--text-secondary)',
            }}
          >
            New to RailRip?{' '}
            <Link
              to="/register"
              style={{
                color: 'var(--accent)',
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              Create a free account
            </Link>
          </div>
        </div>
      </div>

      {/* Responsive: hide left panel on mobile */}
      <style>{`
        @media (max-width: 700px) {
          .login-left-panel { display: none !important; }
          div[style*="grid-template-columns: 1fr 1fr"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  )
}

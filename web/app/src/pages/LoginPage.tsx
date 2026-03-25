import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLocalePath } from '../hooks/useLocalePath'
import TrainLogo from '../components/TrainLogo'

export default function LoginPage() {
  const { t } = useTranslation()
  const prefix = useLocalePath()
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
    <div className="grid grid-cols-2 min-h-screen">
      {/* LEFT PANEL */}
      <div
        className="login-left-panel bg-bg-secondary border-r border-border flex flex-col justify-between p-10 relative overflow-hidden"
      >
        {/* Radial glow */}
        <div className="absolute top-[-30%] left-[-20%] w-[80%] h-[80%] pointer-events-none bg-glow-accent-strong" />
        {/* Grid background */}
        <div className="absolute inset-0 pointer-events-none bg-grid-pattern-sm" />

        {/* Logo */}
        <Link
          to={prefix + '/'}
          className="relative z-[2] flex items-center gap-[10px] text-2xl font-extrabold text-text-primary no-underline"
        >
          <TrainLogo />
          Rail<span className="text-accent">Rip</span>
        </Link>

        {/* Content */}
        <div className="relative z-[2] flex-1 flex flex-col justify-center">
          <div className="text-[clamp(1.8rem,3vw,2.8rem)] font-black leading-[1.15] tracking-[-1px] mb-5">
            {t('login.heroTitle1')}
            <br />
            {t('login.heroTitle2')}{' '}
            <span className="text-accent italic">
              {t('login.heroTitle2Accent')}
            </span>
            .
            <br />
            {t('login.heroTitle3')}
          </div>
          <p className="text-text-secondary text-base leading-[1.7] max-w-[380px] mb-9">
            {t('login.heroDesc')}
          </p>
          <div className="flex flex-col gap-[14px]">
            {[
              { icon: 'fas fa-key', text: t('login.perkKeys') },
              { icon: 'fas fa-chart-bar', text: t('login.perkAnalytics') },
              { icon: 'fas fa-book', text: t('login.perkDocs') },
            ].map((perk) => (
              <div
                key={perk.icon}
                className="flex items-center gap-3 text-[0.9rem] text-text-secondary"
              >
                <div className="w-8 h-8 bg-[rgba(255,107,53,0.1)] border border-[rgba(255,107,53,0.2)] rounded-lg flex items-center justify-center text-[0.9rem] text-accent shrink-0">
                  <i className={perk.icon} />
                </div>
                {perk.text}
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-[2] text-[0.78rem] text-text-muted">
          &copy; 2025 RailRip &mdash;{' '}
          <Link to={prefix + '/tos'} className="text-inherit">
            {t('login.terms')}
          </Link>{' '}
          &middot;{' '}
          <Link to={prefix + '/privacy'} className="text-inherit">
            {t('login.privacy')}
          </Link>
        </div>

        {/* Train stripe */}
        <div className="absolute bottom-0 left-0 right-0 h-1 opacity-40 train-stripe" />
      </div>

      {/* RIGHT PANEL */}
      <div className="flex items-center justify-center p-10 overflow-y-auto">
        <div className="w-full max-w-[420px]">
          {/* Heading */}
          <div className="mb-2">
            <h1 className="text-[1.9rem] font-extrabold tracking-[-0.5px] text-text-primary mb-[6px]">
              {t('login.welcomeBack')}
            </h1>
            <p className="text-[0.9rem] text-text-secondary mb-9">
              {t('login.noAccount')}{' '}
              <Link
                to={prefix + '/register'}
                className="text-accent no-underline font-semibold"
              >
                {t('login.createOneFree')}
              </Link>
            </p>
          </div>

          {/* Error alert */}
          {showError && (
            <div
              key={shakeKey}
              className="flex items-start gap-3 bg-[rgba(248,113,113,0.08)] border border-[rgba(248,113,113,0.3)] rounded-[10px] px-4 py-[14px] mb-6 text-[0.88rem] text-rr-red leading-[1.5] animate-[shake_0.4s_ease]"
            >
              <i
                className="fas fa-circle-exclamation mt-[1px] shrink-0"
              />
              <span>
                {t('login.errorInvalid')}
              </span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} autoComplete="off" noValidate>
            {/* Email */}
            <div className="mb-5">
              <label
                htmlFor="login-email"
                className="block text-[0.82rem] font-semibold text-text-secondary mb-2 tracking-[0.04em] uppercase"
              >
                {t('login.emailLabel')}
              </label>
              <div className="relative flex items-center">
                <i
                  className="fas fa-envelope absolute left-[14px] text-text-muted text-[0.85rem] pointer-events-none z-[2]"
                />
                <input
                  type="email"
                  id="login-email"
                  name="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-input-bg rounded-[10px] pl-10 pr-[14px] py-[13px] font-sans text-[0.95rem] text-text-primary transition-[border-color,box-shadow] duration-200 outline-none"
                  style={{
                    border: `1px solid ${fieldError ? 'rgba(248,113,113,0.5)' : 'var(--input-border)'}`,
                    boxShadow: fieldError
                      ? '0 0 0 3px rgba(248,113,113,0.1)'
                      : 'none',
                  }}
                />
              </div>
            </div>

            {/* Password */}
            <div className="mb-5">
              <label
                htmlFor="login-password"
                className="block text-[0.82rem] font-semibold text-text-secondary mb-2 tracking-[0.04em] uppercase"
              >
                {t('login.passwordLabel')}
              </label>
              <div className="relative flex items-center">
                <i
                  className="fas fa-lock absolute left-[14px] text-text-muted text-[0.85rem] pointer-events-none z-[2]"
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="login-password"
                  name="password"
                  placeholder={'\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-input-bg rounded-[10px] pl-10 pr-[14px] py-[13px] font-sans text-[0.95rem] text-text-primary transition-[border-color,box-shadow] duration-200 outline-none"
                  style={{
                    border: `1px solid ${fieldError ? 'rgba(248,113,113,0.5)' : 'var(--input-border)'}`,
                    boxShadow: fieldError
                      ? '0 0 0 3px rgba(248,113,113,0.1)'
                      : 'none',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  title="Toggle password visibility"
                  className="absolute right-[14px] bg-none border-none text-text-muted cursor-pointer text-[0.85rem] p-1 transition-colors duration-200 z-[2]"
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
            <div className="flex justify-between items-center mb-5">
              <label className="flex items-center gap-2 text-[0.85rem] text-text-secondary cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 cursor-pointer accent-accent"
                />
                {t('login.rememberMe')}
              </label>
              <a
                href="#"
                className="text-[0.85rem] text-accent no-underline font-semibold"
              >
                {t('login.forgotPassword')}
              </a>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full bg-accent text-white font-sans text-base font-bold px-6 py-[15px] rounded-[10px] border-none transition-[opacity,box-shadow] duration-200 shadow-[0_4px_20px_rgba(255,107,53,0.3)] flex items-center justify-center gap-[10px] relative overflow-hidden ${loading ? 'cursor-not-allowed opacity-60' : 'cursor-pointer opacity-100'}`}
            >
              {loading && (
                <div className="w-[18px] h-[18px] border-2 border-[rgba(255,255,255,0.3)] border-t-white rounded-full animate-[spin_0.7s_linear_infinite]" />
              )}
              <span className={loading ? 'opacity-70' : 'opacity-100'}>
                {loading ? t('login.signingIn') : t('login.signInArrow')}
              </span>
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-7 text-text-muted text-[0.8rem]">
            <span className="flex-1 h-px bg-border" />
            {t('login.or')}
            <span className="flex-1 h-px bg-border" />
          </div>

          {/* Signup link */}
          <div className="text-center text-[0.88rem] text-text-secondary">
            {t('login.newToRailrip')}{' '}
            <Link
              to={prefix + '/register'}
              className="text-accent font-bold no-underline"
            >
              {t('login.createFreeAccount')}
            </Link>
          </div>
        </div>
      </div>

      {/* Responsive: hide left panel on mobile */}
      <style>{`
        @media (max-width: 700px) {
          .login-left-panel { display: none !important; }
          div[class*="grid-cols-2"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  )
}

import { useState, useCallback, type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import TrainLogo from '../components/TrainLogo'

/* ---------- password strength helper ---------- */
function getStrength(val: string): number {
  let s = 0
  if (val.length >= 8) s++
  if (/[A-Z]/.test(val)) s++
  if (/[0-9]/.test(val)) s++
  if (/[^A-Za-z0-9]/.test(val)) s++
  return s
}
function barColor(strength: number): string {
  if (strength <= 1) return 'var(--red)'
  if (strength <= 2) return 'var(--gold)'
  return 'var(--green)'
}

/* ---------- card formatters ---------- */
function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').substring(0, 16)
  return digits.replace(/(.{4})/g, '$1 ').trim()
}
function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, '').substring(0, 4)
  if (digits.length >= 3) return digits.substring(0, 2) + ' / ' + digits.substring(2)
  return digits
}

/* ---------- Clerk error helpers ---------- */
function readClerkError(error: any): string {
  const first = error?.errors?.[0] ?? null
  const code = String(first?.code ?? '').toLowerCase()
  const message = first?.longMessage || first?.message || error?.message || ''
  const status = error?.status || error?.statusCode

  if (code.includes('captcha') || /captcha|turnstile|bot/i.test(message))
    return 'CAPTCHA verification failed. Please complete the challenge again and retry.'
  if (status === 401 || /unauthorized|not authorized|forbidden/i.test(message))
    return 'Clerk rejected this request (401). Confirm your publishable key belongs to this Clerk instance and add this site origin to Clerk allowed origins for your environment.'
  if (/origin|domain|host/i.test(message) && /not allowed|not authorized|invalid/i.test(message))
    return 'This origin is not allowed by Clerk. Add your current app URL to Clerk allowed origins and try again.'
  if (first?.longMessage) return first.longMessage
  if (first?.message) return first.message
  return error?.message ?? 'Unable to create your account right now. Please try again.'
}

function isCaptchaFailure(error: any): boolean {
  const first = error?.errors?.[0] ?? null
  const code = String(first?.code ?? '').toLowerCase()
  const message = String(first?.longMessage || first?.message || error?.message || '').toLowerCase()
  const status = error?.status || error?.statusCode
  if (status === 401 || status === 403) return true
  return code.includes('captcha') || message.includes('captcha') || message.includes('turnstile') || message.includes('bot') || message.includes('unauthorized')
}

export default function RegisterPage() {
  /* ---------- state ---------- */
  const [step, setStep] = useState<1 | 2>(1)
  const [showSuccess, setShowSuccess] = useState(false)

  // Step 1
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [userCount, setUserCount] = useState('')
  const [emailError, setEmailError] = useState(false)
  const [passwordError, setPasswordError] = useState(false)
  const [userCountError, setUserCountError] = useState(false)
  const [step1Loading, setStep1Loading] = useState(false)
  const [step1ServerError, setStep1ServerError] = useState('')

  // Step 2
  const [cardName, setCardName] = useState('')
  const [cardNum, setCardNum] = useState('')
  const [cardExp, setCardExp] = useState('')
  const [cardCvc, setCardCvc] = useState('')
  const [cardNameError, setCardNameError] = useState(false)
  const [cardNumError, setCardNumError] = useState(false)
  const [cardExpError, setCardExpError] = useState(false)
  const [cardCvcError, setCardCvcError] = useState(false)
  const [step2Loading, setStep2Loading] = useState(false)

  const [createdClerkUserId, setCreatedClerkUserId] = useState<string | null>(null)

  const pwStrength = password.length > 0 ? getStrength(password) : 0

  /* ---------- Clerk helpers ---------- */
  const getClerkInstance = useCallback(async () => {
    const Clerk = (window as any).Clerk
    if (Clerk) return Clerk
    throw new Error('Signup is unavailable right now.')
  }, [])

  /* ---------- step 1 submit ---------- */
  const submitStep1 = async () => {
    let valid = true
    setStep1ServerError('')

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError(true); valid = false
    } else setEmailError(false)

    if (password.length < 8) {
      setPasswordError(true); valid = false
    } else setPasswordError(false)

    if (!userCount) {
      setUserCountError(true); valid = false
    } else setUserCountError(false)

    if (!valid) return

    setStep1Loading(true)

    try {
      let userId = createdClerkUserId
      if (!userId) {
        const clerk = await getClerkInstance()
        const result = await clerk.client.signUp.create({
          emailAddress: email,
          password,
          unsafeMetadata: { expectedActiveUsers: userCount },
        })

        const emailNeedsVerification =
          result &&
          result.status !== 'complete' &&
          (
            (Array.isArray(result.unverifiedFields) && result.unverifiedFields.includes('email_address')) ||
            (result.verifications?.email_address?.status && result.verifications.email_address.status !== 'verified')
          )

        if (emailNeedsVerification) {
          await clerk.client.signUp.prepareEmailAddressVerification()
        }

        if (result?.status === 'complete') {
          userId = result.id
          setCreatedClerkUserId(result.id)
        }
      }

      if (!userId) {
        setStep1Loading(false)
        setStep1ServerError('Signup not completed yet. Please complete verification and try again.')
        return
      }

      setTimeout(() => {
        setStep1Loading(false)
        setStep(2)
      }, 500)
    } catch (error: any) {
      setStep1Loading(false)
      if (isCaptchaFailure(error)) {
        const captcha = document.getElementById('clerk-captcha')
        if (captcha) {
          captcha.scrollIntoView({ behavior: 'smooth', block: 'center' })
          captcha.style.outline = '2px solid var(--red)'
          captcha.style.outlineOffset = '6px'
          setTimeout(() => {
            captcha.style.outline = ''
            captcha.style.outlineOffset = ''
          }, 1800)
        }
        setStep1ServerError('CAPTCHA verification failed. Please complete the challenge again and click Continue.')
        return
      }
      setStep1ServerError(readClerkError(error))
    }
  }

  /* ---------- step 2 submit ---------- */
  const submitStep2 = async () => {
    let valid = true
    const rawCardNum = cardNum.replace(/\s/g, '')
    const expClean = cardExp.replace(/\s/g, '')
    const expMatch = expClean.match(/^(\d{2})\/(\d{2})$/)

    if (!cardName.trim()) { setCardNameError(true); valid = false } else setCardNameError(false)
    if (!/^\d{16}$/.test(rawCardNum)) { setCardNumError(true); valid = false } else setCardNumError(false)
    if (!expMatch || parseInt(expMatch[1]) > 12 || parseInt(expMatch[1]) < 1) {
      setCardExpError(true); valid = false
    } else setCardExpError(false)
    if (!/^\d{3,4}$/.test(cardCvc)) { setCardCvcError(true); valid = false } else setCardCvcError(false)

    if (!valid) return

    setStep2Loading(true)

    try {
      const clerk = await getClerkInstance()
      if (!clerk.user && createdClerkUserId) {
        const sessions = clerk.client?.sessions
        const activeSession = sessions?.length > 0 ? sessions[sessions.length - 1] : null
        if (activeSession) await clerk.setActive({ session: activeSession.id })
      }
      if (clerk.user) {
        const existing = clerk.user.unsafeMetadata || {}
        await clerk.user.update({
          unsafeMetadata: { ...existing, hasSubmittedPaymentIntent: true },
        })
      }
    } catch {
      /* non-critical */
    }

    setTimeout(() => {
      setStep2Loading(false)
      setShowSuccess(true)
    }, 1200)
  }

  /* ---------- input styles ---------- */
  const inputStyle = (hasError: boolean): React.CSSProperties => ({
    width: '100%',
    background: 'var(--input-bg)',
    border: `1.5px solid ${hasError ? 'var(--red)' : 'var(--input-border)'}`,
    borderRadius: '10px',
    padding: '11px 16px',
    fontSize: '0.9rem',
    color: 'var(--text-primary)',
    fontFamily: 'inherit',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    outline: 'none',
    appearance: 'none' as const,
  })

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.83rem',
    fontWeight: 600,
    color: 'var(--text-secondary)',
    marginBottom: '7px',
    letterSpacing: '0.2px',
  }

  const errorTextStyle: React.CSSProperties = {
    fontSize: '0.75rem',
    color: 'var(--red)',
    marginTop: '5px',
  }

  /* ---------- render ---------- */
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
        className="register-left-panel"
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
        <div
          style={{
            position: 'absolute',
            top: '-30%',
            left: '-20%',
            width: '80%',
            height: '80%',
            background: 'radial-gradient(ellipse, rgba(255,107,53,0.06) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />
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
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '4px',
            background: 'repeating-linear-gradient(90deg, var(--accent) 0, var(--accent) 24px, transparent 24px, transparent 32px)',
            opacity: 0.4,
          }}
        />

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
            Get started in
            <br />
            <span style={{ color: 'var(--accent)', fontStyle: 'italic' }}>minutes.</span>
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
            Create your free RailRip account and start building
            anticheat-bypassed cheats today. No card charge until you upgrade
            — your free tier activates immediately.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              { icon: '\u26A1', text: '1,000 free API requests per hour, forever' },
              { icon: '\uD83D\uDCE6', text: 'Full packet stream + input injection on free tier' },
              { icon: '\uD83D\uDD12', text: "Zero illegitimate software on your users' machines" },
              { icon: '\uD83D\uDE80', text: 'Scale to standard billing automatically as you grow' },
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
                    flexShrink: 0,
                  }}
                >
                  {perk.icon}
                </div>
                <span>{perk.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            fontSize: '0.78rem',
            color: 'var(--text-muted)',
          }}
        >
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--accent)' }}>
            Sign in
          </Link>
        </div>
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
        <div style={{ width: '100%', maxWidth: '440px' }}>
          {!showSuccess && (
            <>
              {/* Step progress */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '36px',
                }}
              >
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    border: `2px solid ${step === 1 ? 'var(--accent)' : 'var(--green)'}`,
                    background: step === 1 ? 'var(--accent)' : 'var(--green)',
                    color: '#fff',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.4s',
                    boxShadow: step === 1 ? '0 0 12px rgba(255,107,53,0.25)' : 'none',
                  }}
                >
                  {step === 1 ? '1' : '\u2713'}
                </div>
                <div
                  style={{
                    flex: 1,
                    height: '2px',
                    background: 'var(--border)',
                    borderRadius: '1px',
                    overflow: 'hidden',
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      background: 'var(--accent)',
                      borderRadius: '1px',
                      width: step === 2 ? '100%' : '0%',
                      transition: 'width 0.6s cubic-bezier(0.16,1,0.3,1)',
                    }}
                  />
                </div>
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    border: `2px solid ${step === 2 ? 'var(--accent)' : 'var(--border)'}`,
                    background: step === 2 ? 'var(--accent)' : 'transparent',
                    color: step === 2 ? '#fff' : 'var(--text-muted)',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.4s',
                    boxShadow: step === 2 ? '0 0 12px rgba(255,107,53,0.25)' : 'none',
                  }}
                >
                  2
                </div>
                <span
                  style={{
                    fontSize: '0.72rem',
                    color: 'var(--text-muted)',
                    marginLeft: '4px',
                    fontWeight: 500,
                  }}
                >
                  {step === 1 ? 'Account Details' : 'Payment Details'}
                </span>
              </div>

              {/* Forms viewport */}
              <div style={{ position: 'relative', overflow: 'hidden' }}>
                {/* STEP 1 */}
                <div
                  style={{
                    width: '100%',
                    transition: 'transform 0.55s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.45s ease',
                    opacity: step === 1 ? 1 : 0,
                    transform: step === 1 ? 'translateX(0)' : 'translateX(-110%)',
                    position: step === 1 ? 'relative' : 'absolute',
                    top: 0,
                    left: 0,
                    pointerEvents: step === 1 ? 'auto' : 'none',
                  }}
                >
                  <div style={{ marginBottom: '28px' }}>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '0.78rem',
                        color: 'var(--accent)',
                        fontWeight: 600,
                        marginBottom: '8px',
                      }}
                    >
                      {'\uD83D\uDE82'} Step 1 of 2
                    </div>
                    <h1
                      style={{
                        fontSize: '1.6rem',
                        fontWeight: 800,
                        letterSpacing: '-0.5px',
                        marginBottom: '6px',
                      }}
                    >
                      Create your account
                    </h1>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      Start your free trial — no charge required to get started.
                    </p>
                  </div>

                  {/* Email */}
                  <div style={{ marginBottom: '18px' }}>
                    <label htmlFor="reg-email" style={labelStyle}>
                      Email address
                    </label>
                    <input
                      type="email"
                      id="reg-email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      style={inputStyle(emailError)}
                    />
                    {emailError && (
                      <div style={errorTextStyle}>Please enter a valid email address.</div>
                    )}
                  </div>

                  {/* Password */}
                  <div style={{ marginBottom: '18px' }}>
                    <label htmlFor="reg-password" style={labelStyle}>
                      Password
                    </label>
                    <input
                      type="password"
                      id="reg-password"
                      placeholder="At least 8 characters"
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      style={inputStyle(passwordError)}
                    />
                    {/* Strength meter */}
                    <div style={{ marginTop: '8px', display: 'flex', gap: '4px' }}>
                      {[0, 1, 2, 3].map((i) => (
                        <div
                          key={i}
                          style={{
                            flex: 1,
                            height: '3px',
                            borderRadius: '2px',
                            background: i < pwStrength ? barColor(pwStrength) : 'var(--border)',
                            transition: 'background 0.3s',
                          }}
                        />
                      ))}
                    </div>
                    {passwordError && (
                      <div style={errorTextStyle}>Password must be at least 8 characters.</div>
                    )}
                  </div>

                  {/* User count */}
                  <div style={{ marginBottom: '18px' }}>
                    <label htmlFor="reg-usercount" style={labelStyle}>
                      Expected active user count
                    </label>
                    <select
                      id="reg-usercount"
                      value={userCount}
                      onChange={(e) => setUserCount(e.target.value)}
                      style={{
                        ...inputStyle(userCountError),
                        backgroundImage:
                          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath d='M2 4l4 4 4-4' fill='none' stroke='%23666680' stroke-width='1.5'/%3E%3C/svg%3E\")",
                        backgroundRepeat: 'no-repeat',
                        backgroundPosition: 'right 14px center',
                        cursor: 'pointer',
                      }}
                    >
                      <option value="" disabled>
                        Select expected users...
                      </option>
                      <option value="1-10">1 - 10 users (hobby / testing)</option>
                      <option value="10-100">10 - 100 users (small release)</option>
                      <option value="100-1000">100 - 1,000 users (growing product)</option>
                      <option value="1000-10000">1,000 - 10,000 users (large deployment)</option>
                      <option value="10000+">10,000+ users (enterprise)</option>
                    </select>
                    <div
                      style={{
                        fontSize: '0.75rem',
                        color: 'var(--text-muted)',
                        marginTop: '5px',
                      }}
                    >
                      Helps us allocate cloud resources for your sessions.
                    </div>
                    {userCountError && (
                      <div style={errorTextStyle}>Please select an expected user count.</div>
                    )}
                  </div>

                  {/* Clerk CAPTCHA container */}
                  <div
                    id="clerk-captcha"
                    data-cl-theme="dark"
                    data-cl-size="flexible"
                    style={{ marginTop: '8px' }}
                  />

                  {/* Continue button */}
                  <button
                    type="button"
                    onClick={submitStep1}
                    disabled={step1Loading}
                    style={{
                      width: '100%',
                      padding: '14px 0',
                      background: 'var(--accent)',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '12px',
                      fontSize: '0.95rem',
                      fontWeight: 700,
                      fontFamily: 'inherit',
                      cursor: step1Loading ? 'not-allowed' : 'pointer',
                      transition: 'background 0.2s, transform 0.15s, box-shadow 0.2s',
                      boxShadow: '0 4px 20px rgba(255,107,53,0.25)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      marginTop: '24px',
                      opacity: step1Loading ? 0.7 : 1,
                      pointerEvents: step1Loading ? 'none' : 'auto',
                    }}
                  >
                    {step1Loading ? (
                      <div
                        style={{
                          width: '16px',
                          height: '16px',
                          border: '2px solid rgba(255,255,255,0.3)',
                          borderTopColor: '#fff',
                          borderRadius: '50%',
                          animation: 'spin 0.7s linear infinite',
                        }}
                      />
                    ) : (
                      <span>Continue &rarr;</span>
                    )}
                  </button>

                  {step1ServerError && (
                    <div style={{ ...errorTextStyle, marginTop: '10px' }}>
                      {step1ServerError}
                    </div>
                  )}

                  <p
                    style={{
                      textAlign: 'center',
                      fontSize: '0.75rem',
                      color: 'var(--text-muted)',
                      marginTop: '16px',
                      lineHeight: 1.5,
                    }}
                  >
                    By continuing you agree to our{' '}
                    <Link to="/tos" style={{ color: 'var(--accent)', textDecoration: 'none' }}>
                      Terms of Service
                    </Link>{' '}
                    and{' '}
                    <Link to="/privacy" style={{ color: 'var(--accent)', textDecoration: 'none' }}>
                      Privacy Policy
                    </Link>
                    .
                  </p>
                </div>

                {/* STEP 2 */}
                <div
                  style={{
                    width: '100%',
                    transition: 'transform 0.55s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.45s ease',
                    opacity: step === 2 ? 1 : 0,
                    transform: step === 2 ? 'translateX(0)' : 'translateX(110%)',
                    position: step === 2 ? 'relative' : 'absolute',
                    top: 0,
                    left: 0,
                    pointerEvents: step === 2 ? 'auto' : 'none',
                  }}
                >
                  <div style={{ marginBottom: '28px' }}>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '0.78rem',
                        color: 'var(--accent)',
                        fontWeight: 600,
                        marginBottom: '8px',
                      }}
                    >
                      {'\uD83D\uDCB3'} Step 2 of 2
                    </div>
                    <h1
                      style={{
                        fontSize: '1.6rem',
                        fontWeight: 800,
                        letterSpacing: '-0.5px',
                        marginBottom: '6px',
                      }}
                    >
                      Activate free trial
                    </h1>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      Your card is saved for future billing. You won't be charged today.
                    </p>
                  </div>

                  {/* Trial banner */}
                  <div
                    style={{
                      background: 'rgba(74,222,128,0.06)',
                      border: '1px solid rgba(74,222,128,0.2)',
                      borderRadius: '10px',
                      padding: '14px 18px',
                      marginBottom: '22px',
                      display: 'flex',
                      gap: '12px',
                      alignItems: 'flex-start',
                    }}
                  >
                    <div style={{ fontSize: '1.1rem', flexShrink: 0, paddingTop: '1px' }}>
                      {'\u2705'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          fontSize: '0.85rem',
                          fontWeight: 700,
                          color: 'var(--green)',
                          marginBottom: '3px',
                        }}
                      >
                        Free trial — no charge today
                      </div>
                      <div
                        style={{
                          fontSize: '0.8rem',
                          color: 'var(--text-secondary)',
                          lineHeight: 1.5,
                        }}
                      >
                        You get full access for free during your trial. After the trial, Standard
                        plan is {'\u20AC'}5 per user / month.
                      </div>
                      <div
                        style={{
                          fontSize: '0.72rem',
                          color: 'var(--text-muted)',
                          marginTop: '5px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        {'\uD83D\uDD12'} Secured with 256-bit TLS encryption
                      </div>
                    </div>
                  </div>

                  {/* Card logos */}
                  <div
                    style={{
                      display: 'flex',
                      gap: '8px',
                      marginBottom: '16px',
                      alignItems: 'center',
                    }}
                  >
                    {[
                      { label: 'VISA', color: '#1a1fe8' },
                      { label: 'MC', color: '#eb001b' },
                      { label: 'AMEX', color: '#2e77bc' },
                    ].map((c) => (
                      <div
                        key={c.label}
                        style={{
                          height: '24px',
                          padding: '2px 8px',
                          background: '#fff',
                          border: '1px solid var(--border)',
                          borderRadius: '5px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.7rem',
                          color: c.color,
                          fontWeight: 700,
                          letterSpacing: '0.5px',
                        }}
                      >
                        {c.label}
                      </div>
                    ))}
                    <span
                      style={{
                        fontSize: '0.72rem',
                        color: 'var(--text-muted)',
                        marginLeft: '4px',
                      }}
                    >
                      Debit cards accepted
                    </span>
                  </div>

                  {/* Cardholder name */}
                  <div style={{ marginBottom: '18px' }}>
                    <label htmlFor="reg-cardname" style={labelStyle}>
                      Cardholder name
                    </label>
                    <input
                      type="text"
                      id="reg-cardname"
                      placeholder="Name as on card"
                      autoComplete="cc-name"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      style={inputStyle(cardNameError)}
                    />
                    {cardNameError && (
                      <div style={errorTextStyle}>Please enter the cardholder name.</div>
                    )}
                  </div>

                  {/* Card number */}
                  <div style={{ marginBottom: '18px' }}>
                    <label htmlFor="reg-cardnum" style={labelStyle}>
                      Card number
                    </label>
                    <input
                      type="text"
                      id="reg-cardnum"
                      placeholder="1234 5678 9012 3456"
                      maxLength={19}
                      autoComplete="cc-number"
                      inputMode="numeric"
                      value={cardNum}
                      onChange={(e: ChangeEvent<HTMLInputElement>) =>
                        setCardNum(formatCardNumber(e.target.value))
                      }
                      style={inputStyle(cardNumError)}
                    />
                    {cardNumError && (
                      <div style={errorTextStyle}>Please enter a valid 16-digit card number.</div>
                    )}
                  </div>

                  {/* Expiry + CVC */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '14px',
                    }}
                  >
                    <div style={{ marginBottom: '18px' }}>
                      <label htmlFor="reg-cardexp" style={labelStyle}>
                        Expiry
                      </label>
                      <input
                        type="text"
                        id="reg-cardexp"
                        placeholder="MM / YY"
                        maxLength={7}
                        autoComplete="cc-exp"
                        inputMode="numeric"
                        value={cardExp}
                        onChange={(e: ChangeEvent<HTMLInputElement>) =>
                          setCardExp(formatExpiry(e.target.value))
                        }
                        style={inputStyle(cardExpError)}
                      />
                      {cardExpError && (
                        <div style={errorTextStyle}>Invalid expiry date.</div>
                      )}
                    </div>
                    <div style={{ marginBottom: '18px' }}>
                      <label htmlFor="reg-cardcvc" style={labelStyle}>
                        CVC
                      </label>
                      <input
                        type="text"
                        id="reg-cardcvc"
                        placeholder={'\u2022\u2022\u2022'}
                        maxLength={4}
                        autoComplete="cc-csc"
                        inputMode="numeric"
                        value={cardCvc}
                        onChange={(e: ChangeEvent<HTMLInputElement>) =>
                          setCardCvc(e.target.value.replace(/\D/g, '').substring(0, 4))
                        }
                        style={inputStyle(cardCvcError)}
                      />
                      {cardCvcError && (
                        <div style={errorTextStyle}>Invalid CVC.</div>
                      )}
                    </div>
                  </div>

                  {/* Register button */}
                  <button
                    type="button"
                    onClick={submitStep2}
                    disabled={step2Loading}
                    style={{
                      width: '100%',
                      padding: '14px 0',
                      background: 'var(--accent)',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '12px',
                      fontSize: '0.95rem',
                      fontWeight: 700,
                      fontFamily: 'inherit',
                      cursor: step2Loading ? 'not-allowed' : 'pointer',
                      transition: 'background 0.2s, transform 0.15s, box-shadow 0.2s',
                      boxShadow: '0 4px 20px rgba(255,107,53,0.25)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      marginTop: '24px',
                      opacity: step2Loading ? 0.7 : 1,
                      pointerEvents: step2Loading ? 'none' : 'auto',
                    }}
                  >
                    {step2Loading ? (
                      <div
                        style={{
                          width: '16px',
                          height: '16px',
                          border: '2px solid rgba(255,255,255,0.3)',
                          borderTopColor: '#fff',
                          borderRadius: '50%',
                          animation: 'spin 0.7s linear infinite',
                        }}
                      />
                    ) : (
                      <span>Register &amp; activate free trial</span>
                    )}
                  </button>

                  <p
                    style={{
                      textAlign: 'center',
                      fontSize: '0.75rem',
                      color: 'var(--text-muted)',
                      marginTop: '16px',
                      lineHeight: 1.5,
                    }}
                  >
                    We're in market research. No payment will be taken — we're collecting
                    payment intent only, not storing card details.
                  </p>
                </div>
              </div>
            </>
          )}

          {/* Success overlay */}
          {showSuccess && (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                padding: '40px 24px',
              }}
            >
              <div
                style={{
                  width: '72px',
                  height: '72px',
                  background: 'rgba(74,222,128,0.1)',
                  border: '2px solid var(--green)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '2rem',
                  marginBottom: '24px',
                  animation: 'popIn 0.5s cubic-bezier(0.16,1,0.3,1)',
                }}
              >
                {'\u2713'}
              </div>
              <h2
                style={{
                  fontSize: '1.5rem',
                  fontWeight: 800,
                  marginBottom: '10px',
                }}
              >
                You're on the waiting list.
              </h2>
              <p
                style={{
                  color: 'var(--text-secondary)',
                  fontSize: '0.95rem',
                  lineHeight: 1.7,
                  maxWidth: '340px',
                }}
              >
                We're being selective about who we let in. You've been added to
                our waiting list — monitor your email for an update from us.
              </p>
              <p
                style={{
                  marginTop: '12px',
                  color: 'var(--text-secondary)',
                  fontSize: '0.85rem',
                }}
              >
                No payment was taken. We only recorded your intent — your card
                details have not been stored.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Responsive */}
      <style>{`
        @media (max-width: 800px) {
          .register-left-panel .left-content-inner { display: none !important; }
          .register-left-panel .left-footer-inner { display: none !important; }
        }
        @media (max-width: 700px) {
          .register-left-panel { display: none !important; }
        }
      `}</style>
    </div>
  )
}

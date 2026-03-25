import { useState, useCallback, type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLocalePath } from '../hooks/useLocalePath'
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
  const { t } = useTranslation()
  const prefix = useLocalePath()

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

  /* ---------- input class helper ---------- */
  const inputCls = (hasError: boolean) =>
    `w-full bg-input-bg rounded-[10px] px-4 py-[11px] text-[0.9rem] text-text-primary font-sans transition-[border-color,box-shadow] duration-200 outline-none appearance-none border-[1.5px] ${hasError ? 'border-rr-red' : 'border-input-border'}`

  /* ---------- render ---------- */
  return (
    <div className="grid grid-cols-2 min-h-screen">
      {/* LEFT PANEL */}
      <div
        className="register-left-panel bg-bg-secondary border-r border-border flex flex-col justify-between p-10 relative overflow-hidden"
      >
        <div className="absolute top-[-30%] left-[-20%] w-[80%] h-[80%] pointer-events-none bg-glow-accent-strong" />
        <div className="absolute inset-0 pointer-events-none bg-grid-pattern-sm" />
        <div className="absolute bottom-0 left-0 right-0 h-1 opacity-40 train-stripe" />

        <Link
          to={prefix + '/'}
          className="relative z-[2] flex items-center gap-[10px] text-2xl font-extrabold text-text-primary no-underline"
        >
          <TrainLogo />
          Rail<span className="text-accent">Rip</span>
        </Link>

        <div className="relative z-[2] flex-1 flex flex-col justify-center">
          <div className="text-[clamp(1.8rem,3vw,2.8rem)] font-black leading-[1.15] tracking-[-1px] mb-5">
            {t('register.heroTitle1')}
            <br />
            <span className="text-accent italic">{t('register.heroTitle2')}</span>
          </div>
          <p className="text-text-secondary text-base leading-[1.7] max-w-[380px] mb-9">
            {t('register.heroDesc')}
          </p>
          <div className="flex flex-col gap-[14px]">
            {[
              { icon: '\u26A1', text: t('register.perk1') },
              { icon: '\uD83D\uDCE6', text: t('register.perk2') },
              { icon: '\uD83D\uDD12', text: t('register.perk3') },
              { icon: '\uD83D\uDE80', text: t('register.perk4') },
            ].map((perk, i) => (
              <div
                key={i}
                className="flex items-center gap-3 text-[0.9rem] text-text-secondary"
              >
                <div className="w-8 h-8 bg-[rgba(255,107,53,0.1)] border border-[rgba(255,107,53,0.2)] rounded-lg flex items-center justify-center text-[0.9rem] shrink-0">
                  {perk.icon}
                </div>
                <span>{perk.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-[2] text-[0.78rem] text-text-muted">
          {t('register.alreadyHaveAccount')}{' '}
          <Link to={prefix + '/login'} className="text-accent">
            {t('register.signIn')}
          </Link>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="flex items-center justify-center p-10 overflow-y-auto">
        <div className="w-full max-w-[440px]">
          {!showSuccess && (
            <>
              {/* Step progress */}
              <div className="flex items-center gap-2 mb-9">
                <div
                  className={`w-7 h-7 rounded-full text-white text-[0.78rem] font-bold flex items-center justify-center transition-all duration-[400ms] ${step === 1 ? 'border-2 border-accent bg-accent shadow-[0_0_12px_rgba(255,107,53,0.25)]' : 'border-2 border-rr-green bg-rr-green shadow-none'}`}
                >
                  {step === 1 ? '1' : '\u2713'}
                </div>
                <div className="flex-1 h-[2px] bg-border rounded-[1px] overflow-hidden relative">
                  <div
                    className="h-full bg-accent rounded-[1px] transition-[width] duration-[600ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                    style={{ width: step === 2 ? '100%' : '0%' }}
                  />
                </div>
                <div
                  className={`w-7 h-7 rounded-full text-[0.78rem] font-bold flex items-center justify-center transition-all duration-[400ms] ${step === 2 ? 'border-2 border-accent bg-accent text-white shadow-[0_0_12px_rgba(255,107,53,0.25)]' : 'border-2 border-border bg-transparent text-text-muted shadow-none'}`}
                >
                  2
                </div>
                <span className="text-[0.72rem] text-text-muted ml-1 font-medium">
                  {step === 1 ? t('register.accountDetails') : t('register.paymentDetails')}
                </span>
              </div>

              {/* Forms viewport */}
              <div className="relative overflow-hidden">
                {/* STEP 1 */}
                <div
                  className="w-full transition-[transform,opacity] duration-[550ms] ease-[cubic-bezier(0.4,0,0.2,1)]"
                  style={{
                    opacity: step === 1 ? 1 : 0,
                    transform: step === 1 ? 'translateX(0)' : 'translateX(-110%)',
                    position: step === 1 ? 'relative' : 'absolute',
                    top: 0,
                    left: 0,
                    pointerEvents: step === 1 ? 'auto' : 'none',
                  }}
                >
                  <div className="mb-7">
                    <div className="inline-flex items-center gap-[6px] text-[0.78rem] text-accent font-semibold mb-2">
                      {'\uD83D\uDE82'} {t('register.step1of2')}
                    </div>
                    <h1 className="text-[1.6rem] font-extrabold tracking-[-0.5px] mb-[6px]">
                      {t('register.createAccount')}
                    </h1>
                    <p className="text-[0.9rem] text-text-secondary leading-[1.6]">
                      {t('register.step1Desc')}
                    </p>
                  </div>

                  {/* Email */}
                  <div className="mb-[18px]">
                    <label htmlFor="reg-email" className="block text-[0.83rem] font-semibold text-text-secondary mb-[7px] tracking-[0.2px]">
                      {t('register.emailLabel')}
                    </label>
                    <input
                      type="email"
                      id="reg-email"
                      placeholder={t('register.emailPlaceholder')}
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputCls(emailError)}
                    />
                    {emailError && (
                      <div className="text-[0.75rem] text-rr-red mt-[5px]">{t('register.emailError')}</div>
                    )}
                  </div>

                  {/* Password */}
                  <div className="mb-[18px]">
                    <label htmlFor="reg-password" className="block text-[0.83rem] font-semibold text-text-secondary mb-[7px] tracking-[0.2px]">
                      {t('register.passwordLabel')}
                    </label>
                    <input
                      type="password"
                      id="reg-password"
                      placeholder={t('register.passwordPlaceholder')}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={inputCls(passwordError)}
                    />
                    {/* Strength meter */}
                    <div className="mt-2 flex gap-1">
                      {[0, 1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="flex-1 h-[3px] rounded-[2px] transition-[background] duration-300"
                          style={{
                            background: i < pwStrength ? barColor(pwStrength) : 'var(--border)',
                          }}
                        />
                      ))}
                    </div>
                    {passwordError && (
                      <div className="text-[0.75rem] text-rr-red mt-[5px]">{t('register.passwordError')}</div>
                    )}
                  </div>

                  {/* User count */}
                  <div className="mb-[18px]">
                    <label htmlFor="reg-usercount" className="block text-[0.83rem] font-semibold text-text-secondary mb-[7px] tracking-[0.2px]">
                      {t('register.userCountLabel')}
                    </label>
                    <select
                      id="reg-usercount"
                      value={userCount}
                      onChange={(e) => setUserCount(e.target.value)}
                      className={`${inputCls(userCountError)} cursor-pointer bg-no-repeat bg-[right_14px_center]`}
                      style={{
                        backgroundImage:
                          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath d='M2 4l4 4 4-4' fill='none' stroke='%23666680' stroke-width='1.5'/%3E%3C/svg%3E\")",
                      }}
                    >
                      <option value="" disabled>
                        {t('register.userCountPlaceholder')}
                      </option>
                      <option value="1-10">{t('register.userCountOption1')}</option>
                      <option value="10-100">{t('register.userCountOption2')}</option>
                      <option value="100-1000">{t('register.userCountOption3')}</option>
                      <option value="1000-10000">{t('register.userCountOption4')}</option>
                      <option value="10000+">{t('register.userCountOption5')}</option>
                    </select>
                    <div className="text-[0.75rem] text-text-muted mt-[5px]">
                      {t('register.userCountHelp')}
                    </div>
                    {userCountError && (
                      <div className="text-[0.75rem] text-rr-red mt-[5px]">{t('register.userCountError')}</div>
                    )}
                  </div>

                  {/* Clerk CAPTCHA container */}
                  <div
                    id="clerk-captcha"
                    data-cl-theme="dark"
                    data-cl-size="flexible"
                    className="mt-2"
                  />

                  {/* Continue button */}
                  <button
                    type="button"
                    onClick={submitStep1}
                    disabled={step1Loading}
                    className={`w-full py-[14px] bg-accent text-white border-none rounded-xl text-[0.95rem] font-bold font-sans transition-[background,transform,box-shadow] duration-200 shadow-[0_4px_20px_rgba(255,107,53,0.25)] flex items-center justify-center gap-2 mt-6 ${step1Loading ? 'cursor-not-allowed opacity-70 pointer-events-none' : 'cursor-pointer opacity-100'}`}
                  >
                    {step1Loading ? (
                      <div className="w-4 h-4 border-2 border-[rgba(255,255,255,0.3)] border-t-white rounded-full animate-[spin_0.7s_linear_infinite]" />
                    ) : (
                      <span>{t('register.continue')}</span>
                    )}
                  </button>

                  {step1ServerError && (
                    <div className="text-[0.75rem] text-rr-red mt-[10px]">
                      {step1ServerError}
                    </div>
                  )}

                  <p className="text-center text-[0.75rem] text-text-muted mt-4 leading-[1.5]">
                    {t('register.agreeTerms')}{' '}
                    <Link to={prefix + '/tos'} className="text-accent no-underline">
                      {t('register.termsOfService')}
                    </Link>{' '}
                    {t('register.and')}{' '}
                    <Link to={prefix + '/privacy'} className="text-accent no-underline">
                      {t('register.privacyPolicy')}
                    </Link>
                    .
                  </p>
                </div>

                {/* STEP 2 */}
                <div
                  className="w-full transition-[transform,opacity] duration-[550ms] ease-[cubic-bezier(0.4,0,0.2,1)]"
                  style={{
                    opacity: step === 2 ? 1 : 0,
                    transform: step === 2 ? 'translateX(0)' : 'translateX(110%)',
                    position: step === 2 ? 'relative' : 'absolute',
                    top: 0,
                    left: 0,
                    pointerEvents: step === 2 ? 'auto' : 'none',
                  }}
                >
                  <div className="mb-7">
                    <div className="inline-flex items-center gap-[6px] text-[0.78rem] text-accent font-semibold mb-2">
                      {'\uD83D\uDCB3'} {t('register.step2of2')}
                    </div>
                    <h1 className="text-[1.6rem] font-extrabold tracking-[-0.5px] mb-[6px]">
                      {t('register.activateTrial')}
                    </h1>
                    <p className="text-[0.9rem] text-text-secondary leading-[1.6]">
                      {t('register.step2Desc')}
                    </p>
                  </div>

                  {/* Trial banner */}
                  <div className="bg-[rgba(74,222,128,0.06)] border border-[rgba(74,222,128,0.2)] rounded-[10px] px-[18px] py-[14px] mb-[22px] flex gap-3 items-start">
                    <div className="text-[1.1rem] shrink-0 pt-[1px]">
                      {'\u2705'}
                    </div>
                    <div className="flex-1">
                      <div className="text-[0.85rem] font-bold text-rr-green mb-[3px]">
                        {t('register.trialBannerTitle')}
                      </div>
                      <div className="text-[0.8rem] text-text-secondary leading-[1.5]">
                        {t('register.trialBannerDesc')}
                      </div>
                      <div className="text-[0.72rem] text-text-muted mt-[5px] flex items-center gap-1">
                        {'\uD83D\uDD12'} {t('register.trialBannerSecure')}
                      </div>
                    </div>
                  </div>

                  {/* Card logos */}
                  <div className="flex gap-2 mb-4 items-center">
                    {[
                      { label: 'VISA', color: '#1a1fe8' },
                      { label: 'MC', color: '#eb001b' },
                      { label: 'AMEX', color: '#2e77bc' },
                    ].map((c) => (
                      <div
                        key={c.label}
                        className="h-6 px-2 py-[2px] bg-white border border-border rounded-[5px] flex items-center justify-center text-[0.7rem] font-bold tracking-[0.5px]"
                        style={{ color: c.color }}
                      >
                        {c.label}
                      </div>
                    ))}
                    <span className="text-[0.72rem] text-text-muted ml-1">
                      {t('register.debitAccepted')}
                    </span>
                  </div>

                  {/* Cardholder name */}
                  <div className="mb-[18px]">
                    <label htmlFor="reg-cardname" className="block text-[0.83rem] font-semibold text-text-secondary mb-[7px] tracking-[0.2px]">
                      {t('register.cardholderName')}
                    </label>
                    <input
                      type="text"
                      id="reg-cardname"
                      placeholder={t('register.cardholderPlaceholder')}
                      autoComplete="cc-name"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      className={inputCls(cardNameError)}
                    />
                    {cardNameError && (
                      <div className="text-[0.75rem] text-rr-red mt-[5px]">{t('register.cardholderError')}</div>
                    )}
                  </div>

                  {/* Card number */}
                  <div className="mb-[18px]">
                    <label htmlFor="reg-cardnum" className="block text-[0.83rem] font-semibold text-text-secondary mb-[7px] tracking-[0.2px]">
                      {t('register.cardNumber')}
                    </label>
                    <input
                      type="text"
                      id="reg-cardnum"
                      placeholder={t('register.cardNumberPlaceholder')}
                      maxLength={19}
                      autoComplete="cc-number"
                      inputMode="numeric"
                      value={cardNum}
                      onChange={(e: ChangeEvent<HTMLInputElement>) =>
                        setCardNum(formatCardNumber(e.target.value))
                      }
                      className={inputCls(cardNumError)}
                    />
                    {cardNumError && (
                      <div className="text-[0.75rem] text-rr-red mt-[5px]">{t('register.cardNumberError')}</div>
                    )}
                  </div>

                  {/* Expiry + CVC */}
                  <div className="grid grid-cols-2 gap-[14px]">
                    <div className="mb-[18px]">
                      <label htmlFor="reg-cardexp" className="block text-[0.83rem] font-semibold text-text-secondary mb-[7px] tracking-[0.2px]">
                        {t('register.expiry')}
                      </label>
                      <input
                        type="text"
                        id="reg-cardexp"
                        placeholder={t('register.expiryPlaceholder')}
                        maxLength={7}
                        autoComplete="cc-exp"
                        inputMode="numeric"
                        value={cardExp}
                        onChange={(e: ChangeEvent<HTMLInputElement>) =>
                          setCardExp(formatExpiry(e.target.value))
                        }
                        className={inputCls(cardExpError)}
                      />
                      {cardExpError && (
                        <div className="text-[0.75rem] text-rr-red mt-[5px]">{t('register.expiryError')}</div>
                      )}
                    </div>
                    <div className="mb-[18px]">
                      <label htmlFor="reg-cardcvc" className="block text-[0.83rem] font-semibold text-text-secondary mb-[7px] tracking-[0.2px]">
                        {t('register.cvc')}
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
                        className={inputCls(cardCvcError)}
                      />
                      {cardCvcError && (
                        <div className="text-[0.75rem] text-rr-red mt-[5px]">{t('register.cvcError')}</div>
                      )}
                    </div>
                  </div>

                  {/* Register button */}
                  <button
                    type="button"
                    onClick={submitStep2}
                    disabled={step2Loading}
                    className={`w-full py-[14px] bg-accent text-white border-none rounded-xl text-[0.95rem] font-bold font-sans transition-[background,transform,box-shadow] duration-200 shadow-[0_4px_20px_rgba(255,107,53,0.25)] flex items-center justify-center gap-2 mt-6 ${step2Loading ? 'cursor-not-allowed opacity-70 pointer-events-none' : 'cursor-pointer opacity-100'}`}
                  >
                    {step2Loading ? (
                      <div className="w-4 h-4 border-2 border-[rgba(255,255,255,0.3)] border-t-white rounded-full animate-[spin_0.7s_linear_infinite]" />
                    ) : (
                      <span>{t('register.registerButton')}</span>
                    )}
                  </button>

                  <p className="text-center text-[0.75rem] text-text-muted mt-4 leading-[1.5]">
                    {t('register.step2Note')}
                  </p>
                </div>
              </div>
            </>
          )}

          {/* Success overlay */}
          {showSuccess && (
            <div className="flex flex-col items-center justify-center text-center px-6 py-10">
              <div className="w-[72px] h-[72px] bg-[rgba(74,222,128,0.1)] border-2 border-rr-green rounded-full flex items-center justify-center text-[2rem] mb-6 animate-[popIn_0.5s_cubic-bezier(0.16,1,0.3,1)]">
                {'\u2713'}
              </div>
              <h2 className="text-2xl font-extrabold mb-[10px]">
                {t('register.successTitle')}
              </h2>
              <p className="text-text-secondary text-[0.95rem] leading-[1.7] max-w-[340px]">
                {t('register.successDesc')}
              </p>
              <p className="mt-3 text-text-secondary text-[0.85rem]">
                {t('register.successNote')}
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

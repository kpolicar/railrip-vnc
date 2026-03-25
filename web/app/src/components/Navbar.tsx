import { useState, useRef, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLocalePath, useLocale } from '../hooks/useLocalePath'
import TrainLogo from './TrainLogo'

const FlagGB = () => (
  <svg width="16" height="12" viewBox="0 0 60 40" className="rounded-sm shrink-0">
    <rect width="60" height="40" fill="#012169" />
    <path d="M0 0L60 40M60 0L0 40" stroke="#fff" strokeWidth="7" />
    <path d="M0 0L60 40M60 0L0 40" stroke="#C8102E" strokeWidth="4" />
    <path d="M30 0V40M0 20H60" stroke="#fff" strokeWidth="11" />
    <path d="M30 0V40M0 20H60" stroke="#C8102E" strokeWidth="7" />
  </svg>
)

const FlagRU = () => (
  <svg width="16" height="12" viewBox="0 0 60 40" className="rounded-sm shrink-0">
    <rect width="60" height="13.3" fill="#fff" />
    <rect y="13.3" width="60" height="13.4" fill="#0039A6" />
    <rect y="26.7" width="60" height="13.3" fill="#D52B1E" />
  </svg>
)

const languages = [
  { code: 'en', label: 'English', Flag: FlagGB },
  { code: 'ru', label: 'Русский', Flag: FlagRU },
]

export default function Navbar() {
  const { t } = useTranslation()
  const prefix = useLocalePath()
  const locale = useLocale()
  const location = useLocation()
  const [langOpen, setLangOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const langRef = useRef<HTMLDivElement>(null)
  const navRef = useRef<HTMLElement>(null)

  const switchTo = (code: string) => {
    setLangOpen(false)
    setMobileOpen(false)
    if (code === locale) return
    const path = location.pathname + location.hash
    if (code === 'ru') {
      window.location.href = '/ru' + (path.startsWith('/ru') ? path.replace(/^\/ru/, '') : path)
    } else {
      window.location.href = path.replace(/^\/ru/, '') || '/'
    }
  }

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  // Close mobile menu on window resize past mobile breakpoint
  useEffect(() => {
    const handler = () => {
      if (window.innerWidth > 900) setMobileOpen(false)
    }
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  // Close mobile menu on click outside or Escape key
  useEffect(() => {
    if (!mobileOpen) return
    const clickHandler = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setMobileOpen(false)
      }
    }
    const keyHandler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }
    document.addEventListener('mousedown', clickHandler)
    document.addEventListener('keydown', keyHandler)
    return () => {
      document.removeEventListener('mousedown', clickHandler)
      document.removeEventListener('keydown', keyHandler)
    }
  }, [mobileOpen])

  const current = languages.find((l) => l.code === locale) || languages[0]

  const langDropdown = (
    <div ref={langRef} className="relative shrink-0">
      <button
        onClick={() => setLangOpen((v) => !v)}
        className="flex items-center gap-[6px] bg-[rgba(255,255,255,0.06)] border border-border rounded-lg px-[10px] py-[5px] text-text-secondary cursor-pointer font-inherit text-[0.78rem] font-semibold transition-[border-color] duration-200"
      >
        <current.Flag />
        <span>{current.code.toUpperCase()}</span>
        <i
          className="fas fa-chevron-down text-[0.55rem] transition-transform duration-200"
          style={{
            transform: langOpen ? 'rotate(180deg)' : 'rotate(0)',
          }}
        />
      </button>
      {langOpen && (
        <div className="absolute top-[calc(100%+6px)] right-0 bg-[rgba(18,18,28,0.95)] backdrop-blur-[16px] border border-border rounded-[10px] p-1 min-w-[140px] shadow-[0_8px_32px_rgba(0,0,0,0.4)] z-[9999]">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => switchTo(lang.code)}
              className={`flex items-center gap-2 w-full px-3 py-2 border-none rounded-[7px] cursor-pointer font-inherit text-[0.82rem] transition-[background] duration-150 ${
                lang.code === locale
                  ? 'bg-[rgba(255,107,53,0.1)] text-accent font-semibold'
                  : 'bg-transparent text-text-secondary font-normal'
              }`}
              onMouseEnter={(e) => {
                if (lang.code !== locale) e.currentTarget.style.background = 'rgba(255,255,255,0.05)'
              }}
              onMouseLeave={(e) => {
                if (lang.code !== locale) e.currentTarget.style.background = 'transparent'
              }}
            >
              <lang.Flag />
              <span>{lang.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )

  return (
    <nav ref={navRef} className="fixed top-0 left-0 right-0 z-[1000] bg-[rgba(7,7,13,0.85)] backdrop-blur-[20px] border-b border-border">
      <div className="flex items-center h-[60px] mx-auto px-6">
        {/* Left: logo + nav links + CTA — constrained to max-width */}
        <div
          className="flex items-center justify-between flex-1 mx-auto max-w-[var(--max-width)]"
        >
          <Link
            to={prefix + '/'}
            className="flex items-center gap-2 text-[1.3rem] font-[800] tracking-[-0.5px] text-text-primary"
          >
            <span className="text-[1.1rem]">
              <TrainLogo size={48} />
            </span>
            Rail<span className="text-accent">Rip</span>
          </Link>

          {/* Desktop nav links */}
          <div className="nav-links flex gap-7 items-center">
            <a href={prefix + '/#how-it-works'} className="text-[0.85rem] font-medium text-text-secondary">
              {t('nav.howItWorks')}
            </a>
            <a href={prefix + '/#use-cases'} className="text-[0.85rem] font-medium text-text-secondary">
              {t('nav.useCases')}
            </a>
            <a href={prefix + '/#hero'} className="text-[0.85rem] font-medium text-text-secondary">
              {t('nav.tryIt')}
            </a>
            <a href={prefix + '/#pricing'} className="text-[0.85rem] font-medium text-text-secondary">
              {t('nav.pricing')}
            </a>
            <Link to={prefix + '/docs'} className="text-[0.85rem] font-medium text-text-secondary">
              {t('nav.docs')}
            </Link>
            <a
              href="https://discord.gg/ZnjEDjj6tK"
              target="_blank"
              rel="noopener"
              className="text-[0.85rem] font-medium text-text-secondary"
            >
              {t('nav.discord')}
            </a>
            <Link to={prefix + '/login'} className="text-[0.85rem] font-medium text-text-secondary opacity-75">
              {t('nav.signIn')}
            </Link>
            <Link
              to={prefix + '/register'}
              className="text-[0.85rem] font-semibold rounded-lg bg-accent text-white px-[18px] py-2 transition-[background,transform] duration-200"
            >
              {t('nav.getApiKey')}
            </Link>
          </div>

          {/* Mobile: hamburger button */}
          <button
            className="nav-hamburger hidden bg-none border-none text-text-primary text-[1.3rem] cursor-pointer p-1"
            onClick={() => setMobileOpen((v) => !v)}
          >
            <i className={mobileOpen ? 'fas fa-xmark' : 'fas fa-bars'} />
          </button>
        </div>

        {/* Right: language dropdown — pushed to far right edge (desktop only) */}
        <div className="nav-lang-desktop ml-5">
          {langDropdown}
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="nav-mobile-menu bg-[rgba(7,7,13,0.97)] backdrop-blur-[20px] border-t border-border px-6 pt-5 pb-7 flex flex-col gap-1">
          <a href={prefix + '/#how-it-works'} onClick={() => setMobileOpen(false)} className="nav-mobile-link">{t('nav.howItWorks')}</a>
          <a href={prefix + '/#use-cases'} onClick={() => setMobileOpen(false)} className="nav-mobile-link">{t('nav.useCases')}</a>
          <a href={prefix + '/#hero'} onClick={() => setMobileOpen(false)} className="nav-mobile-link">{t('nav.tryIt')}</a>
          <a href={prefix + '/#pricing'} onClick={() => setMobileOpen(false)} className="nav-mobile-link">{t('nav.pricing')}</a>
          <Link to={prefix + '/docs'} onClick={() => setMobileOpen(false)} className="nav-mobile-link">{t('nav.docs')}</Link>
          <a href="https://discord.gg/ZnjEDjj6tK" target="_blank" rel="noopener" className="nav-mobile-link">{t('nav.discord')}</a>
          <Link to={prefix + '/login'} onClick={() => setMobileOpen(false)} className="nav-mobile-link opacity-75">{t('nav.signIn')}</Link>

          <div className="flex items-center gap-3 mt-4">
            <Link
              to={prefix + '/register'}
              onClick={() => setMobileOpen(false)}
              className="flex-1 text-center bg-accent text-white px-[18px] py-3 rounded-[10px] font-semibold text-[0.9rem] no-underline"
            >
              {t('nav.getApiKey')}
            </Link>
            {langDropdown}
          </div>
        </div>
      )}
    </nav>
  )
}

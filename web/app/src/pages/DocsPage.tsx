import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLocalePath } from '../hooks/useLocalePath'
import SimpleNav from '../components/SimpleNav'

export default function DocsPage() {
  const { t } = useTranslation()
  const prefix = useLocalePath()

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary flex flex-col items-center justify-center relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="fixed top-[-20%] left-1/2 -translate-x-1/2 w-[60%] h-[60%] pointer-events-none bg-glow-accent" />

      {/* Background grid */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-grid-pattern" />

      {/* Nav - fixed position */}
      <div className="fixed top-0 left-0 right-0 z-[100]">
        <SimpleNav />
      </div>

      {/* Error container */}
      <div className="relative z-[2] text-center px-6 py-10 max-w-[600px]">
        {/* Error badge */}
        <div className="inline-flex items-center gap-2 bg-[rgba(248,113,113,0.1)] border border-[rgba(248,113,113,0.25)] text-rr-red rounded-full px-[18px] py-[7px] text-[0.78rem] font-semibold tracking-[0.06em] uppercase mb-8">
          <i className="fas fa-lock" />
          {t('docs.restrictedAccess')}
        </div>

        {/* Lock icon box */}
        <div className="w-20 h-20 rounded-[20px] bg-[rgba(248,113,113,0.07)] border border-[rgba(248,113,113,0.18)] flex items-center justify-center text-[2.2rem] text-rr-red mx-auto mb-9">
          <i className="fas fa-lock" />
        </div>

        {/* 403 with blur glow */}
        <div className="text-[clamp(6rem,14vw,9rem)] font-black tracking-[-4px] leading-none text-text-primary relative mb-2">
          <span
            className="absolute inset-0 text-accent blur-[32px] opacity-[0.18] -z-[1] flex items-center justify-center"
            aria-hidden="true"
          >
            403
          </span>
          403
        </div>

        {/* Title */}
        <div className="text-[1.4rem] font-bold text-text-primary mb-4">
          {t('docs.title')}
        </div>

        {/* Description */}
        <div className="text-base text-text-secondary leading-[1.7] mb-10">
          {t('docs.desc')}{' '}
          <strong className="text-text-primary">
            {t('docs.descBold')}
          </strong>{' '}
          {t('docs.descEnd')}
        </div>

        {/* Action buttons */}
        <div className="flex gap-[14px] justify-center flex-wrap">
          <Link
            to={prefix + '/register'}
            className="inline-flex items-center gap-2 bg-accent text-white font-sans text-[0.9rem] font-bold px-7 py-[13px] rounded-lg no-underline border-none cursor-pointer transition-[opacity,box-shadow] duration-200 shadow-[0_4px_20px_rgba(255,107,53,0.3)]"
          >
            <i className="fas fa-bolt" />
            {t('docs.getApiAccess')}
          </Link>
          <Link
            to={prefix + '/'}
            className="inline-flex items-center gap-2 bg-transparent text-text-secondary font-sans text-[0.9rem] font-semibold px-6 py-3 rounded-lg no-underline border border-border cursor-pointer transition-[color,border-color] duration-200"
          >
            <i className="fas fa-house" />
            {t('docs.learnMore')}
          </Link>
        </div>
      </div>

      {/* Fixed train stripe at bottom */}
      <div className="fixed bottom-0 left-0 right-0 h-[3px] opacity-35 train-stripe" />
    </div>
  )
}

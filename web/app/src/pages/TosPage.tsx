import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLocalePath } from '../hooks/useLocalePath'
import SimpleNav from '../components/SimpleNav'

export default function TosPage() {
  const { t } = useTranslation()
  const prefix = useLocalePath()

  const sections = [
    {
      icon: 'fas fa-file-contract',
      title: t('tos.s1Title'),
      content: <p>{t('tos.s1Content')}</p>,
    },
    {
      icon: 'fas fa-user-check',
      title: t('tos.s2Title'),
      content: <p>{t('tos.s2Content')}</p>,
    },
    {
      icon: 'fas fa-circle-xmark',
      title: t('tos.s3Title'),
      content: (
        <>
          <p>{t('tos.s3Intro')}</p>
          <ul className="pl-5 list-disc">
            <li>{t('tos.s3Li1')}</li>
            <li>{t('tos.s3Li2')}</li>
            <li>{t('tos.s3Li3')}</li>
            <li>{t('tos.s3Li4')}</li>
            <li>{t('tos.s3Li5')}</li>
          </ul>
          <p>{t('tos.s3Outro')}</p>
        </>
      ),
    },
    {
      icon: 'fas fa-credit-card',
      title: t('tos.s4Title'),
      content: <p>{t('tos.s4Content')}</p>,
    },
    {
      icon: 'fas fa-rotate-left',
      title: t('tos.s5Title'),
      content: <p>{t('tos.s5Content')}</p>,
    },
    {
      icon: 'fas fa-shield-halved',
      title: t('tos.s6Title'),
      content: <p>{t('tos.s6Content')}</p>,
    },
    {
      icon: 'fas fa-screwdriver-wrench',
      title: t('tos.s7Title'),
      content: <p>{t('tos.s7Content')}</p>,
    },
    {
      icon: 'fas fa-gavel',
      title: t('tos.s8Title'),
      content: (
        <p>
          {t('tos.s8Content')}{' '}
          <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noopener noreferrer">
            ec.europa.eu/consumers/odr
          </a>
          .
        </p>
      ),
    },
    {
      icon: 'fas fa-pen',
      title: t('tos.s9Title'),
      content: <p>{t('tos.s9Content')}</p>,
    },
    {
      icon: 'fas fa-envelope',
      title: t('tos.s10Title'),
      content: (
        <p>
          {t('tos.s10Content')}{' '}
          <a href="mailto:legal@railrip.cloud">legal@railrip.cloud</a>.
        </p>
      ),
    },
  ]

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary leading-[1.7]">
      <SimpleNav />

      <div className="max-w-[760px] mx-auto px-6 pt-16 pb-[100px]">
        {/* Page header */}
        <div className="mb-[52px] pb-9 border-b border-border">
          <h1 className="text-[clamp(2rem,4vw,2.8rem)] font-black tracking-[-1.5px] text-text-primary mb-[10px]">
            {t('tos.title')} <span className="text-accent">{t('tos.titleAccent')}</span>
          </h1>
          <div className="text-[0.83rem] text-text-muted">
            {t('tos.effectiveDate')}{' '}
            <strong className="text-text-secondary">{t('tos.effectiveDateValue')}</strong>
            {' '}&nbsp;&middot;&nbsp; {t('tos.lastUpdated')}{' '}
            <strong className="text-text-secondary">{t('tos.lastUpdatedValue')}</strong>
          </div>
        </div>

        {/* Info box */}
        <div className="bg-[rgba(255,107,53,0.06)] border border-[rgba(255,107,53,0.18)] rounded-[10px] px-5 py-4 text-[0.88rem] text-text-secondary mb-9 flex gap-3 items-start">
          <i className="fas fa-circle-info text-accent mt-[2px] shrink-0" />
          <div>{t('tos.infoBox')}</div>
        </div>

        {/* Sections */}
        {sections.map((s) => (
          <section key={s.title} className="mb-10">
            <h2 className="text-[1.05rem] font-bold text-text-primary mb-3 flex items-center gap-[10px]">
              <i className={`${s.icon} text-accent text-[0.9rem]`} />
              {s.title}
            </h2>
            <div className="text-[0.93rem] text-text-secondary mb-[10px]">{s.content}</div>
          </section>
        ))}
      </div>

      {/* Footer */}
      <footer className="text-center px-6 py-8 border-t border-border text-[0.8rem] text-text-muted">
        <div className="mb-2">
          <Link to={prefix + '/'} className="text-text-muted no-underline">{t('tos.footerHome')}</Link>
          {' '}&nbsp;&middot;&nbsp;{' '}
          <Link to={prefix + '/privacy'} className="text-text-muted no-underline">{t('tos.footerPrivacy')}</Link>
          {' '}&nbsp;&middot;&nbsp;{' '}
          <Link to={prefix + '/docs'} className="text-text-muted no-underline">{t('tos.footerDocs')}</Link>
          {' '}&nbsp;&middot;&nbsp;{' '}
          <Link to={prefix + '/register'} className="text-text-muted no-underline">{t('tos.footerGetStarted')}</Link>
        </div>
        {t('tos.footerCopyright')}
      </footer>

      {/* Train stripe */}
      <div className="h-[3px] opacity-35 train-stripe" />
    </div>
  )
}

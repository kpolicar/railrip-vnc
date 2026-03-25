import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLocalePath } from '../hooks/useLocalePath'
import SimpleNav from '../components/SimpleNav'

export default function PrivacyPage() {
  const { t } = useTranslation()
  const prefix = useLocalePath()

  const rightsCards = [
    { icon: 'fas fa-eye', text: t('privacy.s6RightAccess') },
    { icon: 'fas fa-pen-to-square', text: t('privacy.s6RightRectification') },
    { icon: 'fas fa-trash', text: t('privacy.s6RightErasure') },
    { icon: 'fas fa-pause', text: t('privacy.s6RightRestriction') },
    { icon: 'fas fa-file-export', text: t('privacy.s6RightPortability') },
    { icon: 'fas fa-hand', text: t('privacy.s6RightObject') },
  ]

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary leading-[1.7]">
      <SimpleNav />

      <div className="max-w-[760px] mx-auto px-6 pt-16 pb-[100px]">
        {/* Page header */}
        <div className="mb-[52px] pb-9 border-b border-border">
          <h1 className="text-[clamp(2rem,4vw,2.8rem)] font-black tracking-[-1.5px] text-text-primary mb-[10px]">
            {t('privacy.title')} <span className="text-accent">{t('privacy.titleAccent')}</span>
          </h1>
          <div className="text-[0.83rem] text-text-muted">
            {t('privacy.effectiveDate')}{' '}
            <strong className="text-text-secondary">{t('privacy.effectiveDateValue')}</strong>
            {' '}&nbsp;&middot;&nbsp; {t('privacy.lastUpdated')}{' '}
            <strong className="text-text-secondary">{t('privacy.lastUpdatedValue')}</strong>
          </div>
        </div>

        {/* Info box */}
        <div className="bg-[rgba(255,107,53,0.06)] border border-[rgba(255,107,53,0.18)] rounded-[10px] px-5 py-4 text-[0.88rem] text-text-secondary mb-9 flex gap-3 items-start">
          <i className="fas fa-shield-halved text-accent mt-[2px] shrink-0" />
          <div>{t('privacy.infoBox')}</div>
        </div>

        {/* 1. Data Controller */}
        <section className="mb-10">
          <h2 className="text-[1.05rem] font-bold text-text-primary mb-3 flex items-center gap-[10px]">
            <i className="fas fa-building text-accent text-[0.9rem]" />
            {t('privacy.s1Title')}
          </h2>
          <p className="text-[0.93rem] text-text-secondary mb-[10px]">
            {t('privacy.s1Content')}{' '}
            <a href="mailto:privacy@railrip.cloud">privacy@railrip.cloud</a>
            {t('privacy.s1Content2')}
          </p>
        </section>

        {/* 2. Data We Collect */}
        <section className="mb-10">
          <h2 className="text-[1.05rem] font-bold text-text-primary mb-3 flex items-center gap-[10px]">
            <i className="fas fa-database text-accent text-[0.9rem]" />
            {t('privacy.s2Title')}
          </h2>
          <p className="text-[0.93rem] text-text-secondary mb-[10px]">{t('privacy.s2Intro')}</p>
          <ul className="pl-5 list-disc">
            <li className="text-[0.93rem] text-text-secondary mb-[6px]"><strong className="text-text-primary">{t('privacy.s2AccountData')}</strong> {t('privacy.s2AccountDataDesc')}</li>
            <li className="text-[0.93rem] text-text-secondary mb-[6px]"><strong className="text-text-primary">{t('privacy.s2PaymentData')}</strong> {t('privacy.s2PaymentDataDesc')}</li>
            <li className="text-[0.93rem] text-text-secondary mb-[6px]"><strong className="text-text-primary">{t('privacy.s2UsageData')}</strong> {t('privacy.s2UsageDataDesc')}</li>
            <li className="text-[0.93rem] text-text-secondary mb-[6px]"><strong className="text-text-primary">{t('privacy.s2TechnicalData')}</strong> {t('privacy.s2TechnicalDataDesc')}</li>
          </ul>
        </section>

        {/* 3. Legal Basis */}
        <section className="mb-10">
          <h2 className="text-[1.05rem] font-bold text-text-primary mb-3 flex items-center gap-[10px]">
            <i className="fas fa-scale-balanced text-accent text-[0.9rem]" />
            {t('privacy.s3Title')}
          </h2>
          <p className="text-[0.93rem] text-text-secondary mb-[10px]">{t('privacy.s3Intro')}</p>
          <ul className="pl-5 list-disc">
            <li className="text-[0.93rem] text-text-secondary mb-[6px]"><strong className="text-text-primary">{t('privacy.s3Contract')}</strong> {t('privacy.s3ContractDesc')}</li>
            <li className="text-[0.93rem] text-text-secondary mb-[6px]"><strong className="text-text-primary">{t('privacy.s3Legitimate')}</strong> {t('privacy.s3LegitimateDesc')}</li>
            <li className="text-[0.93rem] text-text-secondary mb-[6px]"><strong className="text-text-primary">{t('privacy.s3Legal')}</strong> {t('privacy.s3LegalDesc')}</li>
            <li className="text-[0.93rem] text-text-secondary mb-[6px]"><strong className="text-text-primary">{t('privacy.s3Consent')}</strong> {t('privacy.s3ConsentDesc')}</li>
          </ul>
        </section>

        {/* 4. Data Sharing */}
        <section className="mb-10">
          <h2 className="text-[1.05rem] font-bold text-text-primary mb-3 flex items-center gap-[10px]">
            <i className="fas fa-share-nodes text-accent text-[0.9rem]" />
            {t('privacy.s4Title')}
          </h2>
          <p className="text-[0.93rem] text-text-secondary mb-[10px]">{t('privacy.s4Content1')}</p>
          <p className="text-[0.93rem] text-text-secondary mb-[10px]">{t('privacy.s4Content2')}</p>
        </section>

        {/* 5. Retention */}
        <section className="mb-10">
          <h2 className="text-[1.05rem] font-bold text-text-primary mb-3 flex items-center gap-[10px]">
            <i className="fas fa-clock-rotate-left text-accent text-[0.9rem]" />
            {t('privacy.s5Title')}
          </h2>
          <p className="text-[0.93rem] text-text-secondary mb-[10px]">{t('privacy.s5Content')}</p>
        </section>

        {/* 6. Your Rights Under GDPR */}
        <section className="mb-10">
          <h2 className="text-[1.05rem] font-bold text-text-primary mb-3 flex items-center gap-[10px]">
            <i className="fas fa-user-shield text-accent text-[0.9rem]" />
            {t('privacy.s6Title')}
          </h2>
          <p className="text-[0.93rem] text-text-secondary mb-[10px]">{t('privacy.s6Intro')}</p>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-[14px] mt-[14px]">
            {rightsCards.map((card) => (
              <div key={card.icon} className="bg-[rgba(255,255,255,0.025)] border border-border rounded-[10px] px-4 py-[14px] text-[0.87rem] text-text-secondary flex items-start gap-[10px]">
                <i className={`${card.icon} text-accent mt-[1px] text-[0.85rem] shrink-0`} />
                {card.text}
              </div>
            ))}
          </div>
          <p className="text-[0.93rem] text-text-secondary mb-[10px] mt-4">
            {t('privacy.s6Contact')}{' '}
            <a href="mailto:privacy@railrip.cloud">privacy@railrip.cloud</a>
            {t('privacy.s6Contact2')}
          </p>
        </section>

        {/* 7-10 */}
        <section className="mb-10">
          <h2 className="text-[1.05rem] font-bold text-text-primary mb-3 flex items-center gap-[10px]"><i className="fas fa-cookie-bite text-accent text-[0.9rem]" />{t('privacy.s7Title')}</h2>
          <p className="text-[0.93rem] text-text-secondary mb-[10px]">{t('privacy.s7Content')}</p>
        </section>

        <section className="mb-10">
          <h2 className="text-[1.05rem] font-bold text-text-primary mb-3 flex items-center gap-[10px]"><i className="fas fa-lock text-accent text-[0.9rem]" />{t('privacy.s8Title')}</h2>
          <p className="text-[0.93rem] text-text-secondary mb-[10px]">{t('privacy.s8Content')}</p>
        </section>

        <section className="mb-10">
          <h2 className="text-[1.05rem] font-bold text-text-primary mb-3 flex items-center gap-[10px]"><i className="fas fa-pen text-accent text-[0.9rem]" />{t('privacy.s9Title')}</h2>
          <p className="text-[0.93rem] text-text-secondary mb-[10px]">{t('privacy.s9Content')}</p>
        </section>

        <section className="mb-10">
          <h2 className="text-[1.05rem] font-bold text-text-primary mb-3 flex items-center gap-[10px]"><i className="fas fa-envelope text-accent text-[0.9rem]" />{t('privacy.s10Title')}</h2>
          <p className="text-[0.93rem] text-text-secondary mb-[10px]">{t('privacy.s10Content')} <a href="mailto:privacy@railrip.cloud">privacy@railrip.cloud</a></p>
        </section>
      </div>

      {/* Footer */}
      <footer className="text-center px-6 py-8 border-t border-border text-[0.8rem] text-text-muted">
        <div className="mb-2">
          <Link to={prefix + '/'} className="text-text-muted no-underline">{t('privacy.footerHome')}</Link>
          {' '}&nbsp;&middot;&nbsp;{' '}
          <Link to={prefix + '/tos'} className="text-text-muted no-underline">{t('privacy.footerTos')}</Link>
          {' '}&nbsp;&middot;&nbsp;{' '}
          <Link to={prefix + '/docs'} className="text-text-muted no-underline">{t('privacy.footerDocs')}</Link>
          {' '}&nbsp;&middot;&nbsp;{' '}
          <Link to={prefix + '/register'} className="text-text-muted no-underline">{t('privacy.footerGetStarted')}</Link>
        </div>
        {t('privacy.footerCopyright')}
      </footer>

      <div className="h-[3px] opacity-35 train-stripe" />
    </div>
  )
}

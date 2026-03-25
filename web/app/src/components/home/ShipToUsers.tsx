import { useTranslation } from 'react-i18next'
import ScrollReveal from '../ScrollReveal'

export default function ShipToUsers() {
  const { t } = useTranslation()

  const steps = [
    {
      icon: 'fas fa-download',
      title: t('shipToUsers.step1Title'),
      desc: t('shipToUsers.step1Desc'),
      badges: [
        { label: 'TeamViewer', accent: false },
        { label: 'AnyDesk', accent: false },
        { label: 'TightVNC', accent: false },
      ],
    },
    {
      icon: 'fas fa-shield-halved',
      title: t('shipToUsers.step2Title'),
      desc: t('shipToUsers.step2Desc'),
      badges: [{ label: 'Windows Built-in VPN', accent: false }],
    },
    {
      icon: 'fas fa-scroll',
      title: t('shipToUsers.step3Title'),
      desc: t('shipToUsers.step3Desc'),
      badges: [],
    },
  ]

  return (
    <section className="section bg-bg-secondary" id="ship-to-users">
      <div className="container">
        <ScrollReveal>
          <div className="text-center">
            <p className="section-label">{t('shipToUsers.label')}</p>
            <h2 className="section-title">
              {t('shipToUsers.title')} <span className="highlight">{t('shipToUsers.titleHighlight')}</span>
            </h2>
            <p className="section-subtitle mx-auto">
              {t('shipToUsers.subtitle')}
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-3 gap-8 mt-12 max-[900px]:grid-cols-1">
          {steps.map((step, i) => (
            <ScrollReveal
              key={i}
              style={{ '--i': i } as React.CSSProperties}
            >
              <div className="bg-bg-card border border-border rounded-[16px] px-7 py-8 h-full text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-[14px] bg-[rgba(255,107,53,0.1)] border border-[rgba(255,107,53,0.25)] text-accent text-[1.4rem] mb-5">
                  <i className={step.icon} />
                </div>
                <div className="text-[1.15rem] font-bold text-text-primary mb-2.5">{step.title}</div>
                <div className="text-[0.88rem] text-text-secondary leading-[1.7] mb-4">{step.desc}</div>
                {step.badges.length > 0 && (
                  <div className="flex flex-wrap gap-2 justify-center">
                    {step.badges.map((b) => (
                      <span
                        key={b.label}
                        className={
                          b.accent
                            ? 'inline-flex items-center gap-[5px] py-[5px] px-3 rounded-full text-[0.75rem] font-semibold bg-[rgba(255,107,53,0.08)] border border-[rgba(255,107,53,0.2)] text-accent'
                            : 'inline-flex items-center gap-[5px] py-[5px] px-3 rounded-full text-[0.75rem] font-semibold bg-bg-secondary border border-border text-text-secondary'
                        }
                      >
                        {b.label}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

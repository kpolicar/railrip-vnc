import { useTranslation } from 'react-i18next'
import ScrollReveal from '../ScrollReveal'

export default function HowItWorks() {
  const { t } = useTranslation()

  const apiTags = [
    t('howItWorks.tagPacket'),
    t('howItWorks.tagVideo'),
    t('howItWorks.tagAudio'),
    t('howItWorks.tagInput'),
  ]

  const steps = [
    {
      num: '01',
      title: t('howItWorks.step1Title'),
      desc: t('howItWorks.step1Desc'),
    },
    {
      num: '02',
      title: t('howItWorks.step2Title'),
      desc: t('howItWorks.step2Desc'),
      tags: apiTags,
    },
    {
      num: '03',
      title: t('howItWorks.step3Title'),
      desc: t('howItWorks.step3Desc'),
    },
  ]

  return (
    <section className="section bg-bg-secondary" id="how-it-works">
      <div className="container">
        <ScrollReveal>
          <p className="section-label">{t('howItWorks.label')}</p>
          <h2 className="section-title">
            {t('howItWorks.title')} <span className="highlight">{t('howItWorks.titleHighlight')}</span>{' '}
            {t('howItWorks.titleEnd')}
          </h2>
          <p className="section-subtitle">
            {t('howItWorks.subtitle')}
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-3 gap-8 mt-12 max-[900px]:grid-cols-1">
          {steps.map((step, i) => (
            <ScrollReveal
              key={step.num}
              style={{ '--i': i } as React.CSSProperties}
            >
              <div className="relative bg-bg-card border border-border rounded-2xl px-7 py-8">
                <div className="text-[3rem] font-black text-accent opacity-15 leading-none mb-4 font-mono">{step.num}</div>
                <div className="text-[1.2rem] font-bold text-text-primary mb-3">{step.title}</div>
                <div className="text-[0.9rem] text-text-secondary leading-[1.7]">{step.desc}</div>
                {step.tags && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {step.tags.map((tag) => (
                      <span key={tag} className="inline-flex items-center gap-1.5 px-[14px] py-1.5 rounded-full text-[0.75rem] font-semibold bg-[rgba(255,107,53,0.08)] border border-[rgba(255,107,53,0.2)] text-accent">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                {i < steps.length - 1 && (
                  <div className="absolute top-1/2 -right-[17px] w-[34px] h-0.5 bg-border max-[900px]:hidden" />
                )}
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

import { useTranslation } from 'react-i18next'
import ScrollReveal from '../ScrollReveal'

export default function UseCases() {
  const { t } = useTranslation()

  const infoSources = [
    {
      icon: 'fas fa-satellite-dish',
      title: t('useCases.netPacketsTitle'),
      desc: t('useCases.netPacketsDesc'),
      tag: 'TCP / UDP',
    },
    {
      icon: 'fas fa-video',
      title: t('useCases.videoTitle'),
      desc: t('useCases.videoDesc'),
      tag: 'Frames / Screenshots',
    },
    {
      icon: 'fas fa-volume-high',
      title: t('useCases.audioTitle'),
      desc: t('useCases.audioDesc'),
      tag: 'PCM / Encoded',
    },
  ]

  const interactionMethods = [
    {
      icon: 'fas fa-box-open',
      title: t('useCases.packetManipTitle'),
      desc: t('useCases.packetManipDesc'),
      tag: 'Read / Write / Inject',
    },
    {
      icon: 'fas fa-mouse',
      title: t('useCases.mouseKeyTitle'),
      desc: t('useCases.mouseKeyDesc'),
      tag: 'VNC Protocol',
    },
  ]

  return (
    <section className="section" id="use-cases">
      <div className="container">
        <ScrollReveal>
          <p className="section-label">{t('useCases.label')}</p>
          <h2 className="section-title">
            {t('useCases.title')}{' '}
            <span className="highlight">{t('useCases.titleHighlight')}</span>
          </h2>
          <p className="section-subtitle">
            {t('useCases.subtitle')}
          </p>
        </ScrollReveal>

        {/* Information Sources */}
        <ScrollReveal>
          <div className="text-[0.78rem] font-bold uppercase tracking-[2px] text-text-muted mb-5 mt-12">
            {t('useCases.infoSourcesLabel')}
          </div>
        </ScrollReveal>
        <div className="grid grid-cols-3 gap-6 max-[900px]:grid-cols-1">
          {infoSources.map((s, i) => (
            <ScrollReveal
              key={s.title}
              style={{ '--i': i } as React.CSSProperties}
            >
              <div className="bg-bg-card border border-border rounded-[16px] py-7 px-6 transition-[border-color,box-shadow] duration-200">
                <div className="text-[1.5rem] mb-4 text-accent"><i className={s.icon} /></div>
                <div className="text-[1.05rem] font-bold text-text-primary mb-2.5">{s.title}</div>
                <div className="text-[0.85rem] text-text-secondary leading-[1.7]">{s.desc}</div>
                <span className="inline-block py-[3px] px-2.5 rounded-full text-[0.7rem] font-semibold mt-3 bg-[rgba(255,107,53,0.08)] border border-[rgba(255,107,53,0.2)] text-accent">{s.tag}</span>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {/* Interaction Methods */}
        <ScrollReveal>
          <div className="text-[0.78rem] font-bold uppercase tracking-[2px] text-text-muted mb-5 mt-10">
            {t('useCases.interactionLabel')}
          </div>
        </ScrollReveal>
        <div className="grid grid-cols-2 gap-6 max-[900px]:grid-cols-1">
          {interactionMethods.map((m, i) => (
            <ScrollReveal
              key={m.title}
              style={{ '--i': i } as React.CSSProperties}
            >
              <div className="bg-bg-card border border-border rounded-[16px] py-7 px-6 transition-[border-color,box-shadow] duration-200">
                <div className="text-[1.5rem] mb-4 text-accent"><i className={m.icon} /></div>
                <div className="text-[1.05rem] font-bold text-text-primary mb-2.5">{m.title}</div>
                <div className="text-[0.85rem] text-text-secondary leading-[1.7]">{m.desc}</div>
                <span className="inline-block py-[3px] px-2.5 rounded-full text-[0.7rem] font-semibold mt-3 bg-[rgba(255,107,53,0.08)] border border-[rgba(255,107,53,0.2)] text-accent">{m.tag}</span>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

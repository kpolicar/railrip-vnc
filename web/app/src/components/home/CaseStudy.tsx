import { useTranslation } from 'react-i18next'
import ScrollReveal from '../ScrollReveal'

export default function CaseStudy() {
  const { t } = useTranslation()

  const caseStudies = [
    {
      name: 'OryxBot',
      url: 'oryxbot.com',
      game: 'Albion Online',
      desc: t('caseStudy.oryxDesc'),
      tech: ['Packet Sniffing', 'Mouse Injection'],
      stats: [
        { value: '24/7', label: t('caseStudy.uptime') },
        { value: '0', label: t('caseStudy.detections') },
      ],
      bgColor: 'rgba(255,107,53,0.05)',
      accentColor: 'var(--accent)',
      bgImage: '/oryxbot-map.svg',
    },
    {
      name: 'Inkybot',
      url: 'inkybot.me',
      game: 'Dofus',
      desc: t('caseStudy.inkyDesc'),
      tech: ['Computer Vision', 'Mouse Injection'],
      stats: [
        { value: '24/7', label: t('caseStudy.uptime') },
        { value: '0', label: t('caseStudy.detections') },
      ],
      bgColor: 'rgba(96,165,250,0.05)',
      accentColor: 'var(--accent)',
      bgImage: '/inkybot-hero.png',
    },
  ]

  return (
    <section className="section bg-bg-secondary" id="case-studies">
      <div className="container">
        <ScrollReveal>
          <p className="section-label">{t('caseStudy.label')}</p>
          <h2 className="section-title">
            {t('caseStudy.title')} <span className="highlight">{t('caseStudy.titleHighlight')}</span>
          </h2>
          <p className="section-subtitle">
            {t('caseStudy.subtitle')}
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-2 gap-8 mt-12 max-[900px]:grid-cols-1">
          {caseStudies.map((cs, i) => (
            <ScrollReveal
              key={cs.name}
              direction={i === 0 ? 'left' : 'right'}
            >
              <div className="bg-bg-card border border-border rounded-2xl overflow-hidden">
                {/* Visual header */}
                <div
                  className="relative h-[180px] flex items-center justify-center overflow-hidden"
                  style={{ background: cs.bgColor }}
                >
                  <div
                    className="absolute inset-0 z-[1]"
                    style={{ background: 'linear-gradient(180deg, rgba(17,17,34,0.4) 0%, rgba(17,17,34,0.95) 100%)' }}
                  />
                  <div
                    className="absolute inset-0 bg-cover bg-center opacity-15 blur-[1px]"
                    style={{ backgroundImage: `url(${cs.bgImage})` }}
                  />
                  <span
                    className="relative z-[2] text-[1.8rem] font-black tracking-[-1px]"
                    style={{ color: cs.accentColor }}
                  >
                    {cs.name}
                  </span>
                </div>

                {/* Body */}
                <div className="px-7 pt-7 pb-8">
                  <div className="flex items-center gap-3 mb-[14px]">
                    <a
                      href={`https://${cs.url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[0.8rem] text-accent font-semibold"
                    >
                      {cs.url} &rarr;
                    </a>
                    <span className="text-[0.75rem] text-text-muted bg-bg-secondary px-[10px] py-[3px] rounded-full border border-border">
                      {cs.game}
                    </span>
                  </div>

                  <div className="text-[0.88rem] text-text-secondary leading-[1.7] mb-[18px]">
                    {cs.desc}
                  </div>

                  <div className="flex flex-wrap gap-2 mb-[18px]">
                    {cs.tech.map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center gap-[5px] px-3 py-[5px] rounded-full text-[0.73rem] font-semibold bg-[rgba(255,107,53,0.08)] border border-[rgba(255,107,53,0.2)] text-accent"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="flex gap-6">
                    {cs.stats.map((s) => (
                      <div
                        key={s.label}
                        className="flex flex-col gap-[2px]"
                      >
                        <span className="text-[1.3rem] font-extrabold text-rr-green font-mono">
                          {s.value}
                        </span>
                        <span className="text-[0.7rem] text-text-muted uppercase tracking-[0.5px]">
                          {s.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

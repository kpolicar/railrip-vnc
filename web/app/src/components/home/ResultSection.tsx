import { useTranslation } from 'react-i18next'
import ScrollReveal from '../ScrollReveal'

export default function ResultSection() {
  const { t } = useTranslation()

  const features = [
    {
      icon: 'fas fa-satellite-dish',
      title: t('result.featureTrafficTitle'),
      desc: t('result.featureTrafficDesc'),
    },
    {
      icon: 'fas fa-box-open',
      title: t('result.featurePacketTitle'),
      desc: t('result.featurePacketDesc'),
    },
    {
      icon: 'fas fa-mouse',
      title: t('result.featureInputTitle'),
      desc: t('result.featureInputDesc'),
    },
    {
      icon: 'fas fa-video',
      title: t('result.featureVideoTitle'),
      desc: t('result.featureVideoDesc'),
    },
  ]

  return (
    <section className="section" id="result">
      <div className="container">
        <ScrollReveal>
          <p className="section-label">{t('result.label')}</p>
          <h2 className="section-title">
            {t('result.title')} <span className="highlight">{t('result.titleHighlight')}</span>
          </h2>
          <p className="text-[1.1rem] text-text-secondary max-w-[600px] leading-[1.7]">
            {t('result.subtitle')}
          </p>
          <div className="mt-[18px] text-[0.85rem] text-text-secondary leading-[1.7]">
            <p className="mb-1.5">
              <i className="fas fa-graduation-cap text-accent mr-1.5" />
              {t('result.backedByResearch')}
            </p>
            <a
              href="https://repozitorij.upr.si/IzpisGradiva.php?id=18642"
              target="_blank"
              rel="noopener noreferrer"
              className="block max-w-[520px] bg-bg-card border border-border rounded-[10px] p-[14px_18px] font-mono text-[0.78rem] text-text-secondary leading-[1.8] transition-[border-color] duration-300 no-underline"
            >
              <span className="text-text-primary font-semibold">{t('result.bibAuthor')}</span> {t('result.bibYear')}{' '}
              <span className="italic text-accent">
                {t('result.bibTitle')}
              </span>
              <br />
              {t('result.bibSource')}
            </a>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-2 gap-12 mt-12 items-start">
          <ScrollReveal direction="left">
            <div className="bg-bg-card border border-border rounded-2xl p-8 flex flex-col items-center gap-0">
              {/* User's Machine */}
              <div
                className="diagram-box user-box p-[18px_28px] rounded-xl bg-bg-card border-[1.5px] border-rr-green text-center font-bold text-[0.9rem] text-text-primary w-full max-w-[260px] shadow-[0_0_20px_rgba(74,222,128,0.1)]"
              >
                <i className="fas fa-desktop mr-1.5" />
                {t('result.userMachine')}
                <div className="text-[0.72rem] text-text-muted font-normal mt-1">{t('result.userMachineSub')}</div>
              </div>

              {/* Arrow: VPN tunnel */}
              <div className="relative py-3 flex flex-col items-center">
                <svg width="16" height="56" viewBox="0 0 16 56">
                  <defs>
                    <linearGradient id="arrowGrad1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4ade80" />
                      <stop offset="100%" stopColor="#ff6b35" />
                    </linearGradient>
                  </defs>
                  <rect x="7.5" y="8" width="1" height="40" fill="url(#arrowGrad1)" />
                  <polygon points="5,10 8,3 11,10" fill="#4ade80" />
                  <polygon points="5,46 8,53 11,46" fill="#ff6b35" />
                </svg>
                <span className="absolute left-[calc(50%+16px)] top-1/2 -translate-y-1/2 text-[0.5rem] font-semibold uppercase tracking-[0.5px] text-text-muted whitespace-nowrap">{t('result.vpnTunnel')}</span>
              </div>

              {/* RailRip Cloud */}
              <div
                className="diagram-box cloud-box p-[18px_28px] rounded-xl bg-bg-card border-[1.5px] border-accent text-center font-bold text-[0.9rem] text-text-primary w-full max-w-[260px] shadow-[0_0_20px_rgba(255,107,53,0.1)]"
              >
                <i className="fas fa-cloud mr-1.5 text-accent" />
                <span className="text-accent">RailRip</span> {t('result.railripCloud')}
                <div className="text-[0.72rem] text-text-muted font-normal mt-1">{t('result.railripCloudSub')}</div>
              </div>

              {/* Arrow: Game traffic */}
              <div className="relative py-3 flex flex-col items-center">
                <svg width="16" height="56" viewBox="0 0 16 56">
                  <defs>
                    <linearGradient id="arrowGrad2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ff6b35" />
                      <stop offset="100%" stopColor="#60a5fa" />
                    </linearGradient>
                  </defs>
                  <rect x="7.5" y="8" width="1" height="40" fill="url(#arrowGrad2)" />
                  <polygon points="5,10 8,3 11,10" fill="#ff6b35" />
                  <polygon points="5,46 8,53 11,46" fill="#60a5fa" />
                </svg>
                <span className="absolute left-[calc(50%+16px)] top-1/2 -translate-y-1/2 text-[0.5rem] font-semibold uppercase tracking-[0.5px] text-text-muted whitespace-nowrap">{t('result.gameTraffic')}</span>
              </div>

              {/* Game Server */}
              <div
                className="diagram-box game-box p-[18px_28px] rounded-xl bg-bg-card border-[1.5px] border-rr-blue text-center font-bold text-[0.9rem] text-text-primary w-full max-w-[260px] shadow-[0_0_20px_rgba(96,165,250,0.1)]"
              >
                <i className="fas fa-globe mr-1.5" />
                {t('result.gameServer')}
                <div className="text-[0.72rem] text-text-muted font-normal mt-1">{t('result.gameServerSub')}</div>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="right">
            <h3 className="text-[1.3rem] font-bold mb-4">
              {t('result.weHandleHardParts')}
            </h3>
            <p
              className="text-base text-text-secondary leading-[1.8] mb-6"
            >
              {t('result.weHandleDesc1')}{' '}
              <strong className="text-text-primary">{t('result.serverSide')}</strong>{' '}
              {t('result.weHandleDesc1b')}
            </p>
            <p
              className="text-text-secondary leading-[1.8] mb-8"
            >
              {t('result.weHandleDesc2')}{' '}
              <strong className="text-text-primary">{t('result.bringOwnHardware')}</strong>{' '}
              {t('result.weHandleDesc2b')}
            </p>
            <div className="grid grid-cols-2 gap-4 mt-7">
              {features.map((f, i) => (
                <div key={i} className="bg-bg-card border border-border rounded-xl p-5">
                  <div className="text-[1.3rem] mb-2.5 text-accent">
                    <i className={f.icon} />
                  </div>
                  <div className="font-bold text-[0.9rem] text-text-primary mb-1.5">{f.title}</div>
                  <div className="text-[0.78rem] text-text-muted leading-normal">{f.desc}</div>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          #result .container > div[class*="grid"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  )
}

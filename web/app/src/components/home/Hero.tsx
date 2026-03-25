import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLocalePath } from '../../hooks/useLocalePath'
import TryItWidget from './TryItWidget'

export default function Hero() {
  const { t } = useTranslation()
  const prefix = useLocalePath()

  return (
    <section
      className="hero min-h-screen flex items-center justify-center px-10 pb-20 pt-0 relative overflow-hidden"
      id="hero"
    >
      <div
        className="hero-bg absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(255,107,53,0.08) 0%, transparent 70%), radial-gradient(ellipse 60% 40% at 80% 100%, rgba(255,215,0,0.05) 0%, transparent 60%)',
        }}
      />
      <div
        className="hero-grid absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          maskImage:
            'radial-gradient(ellipse 70% 50% at 50% 50%, black 30%, transparent 100%)',
        }}
      />

      <div
        className="hero-inner relative z-[2] flex items-start gap-[60px] max-w-[1280px] w-full"
      >
        {/* Left: marketing copy */}
        <div
          className="hero-left flex-1 min-w-0 text-left pt-3"
        >
          <div
            className="hero-badge inline-flex items-center gap-2 bg-[rgba(255,107,53,0.1)] border border-[rgba(255,107,53,0.2)] py-1.5 px-4 rounded-full text-[0.8rem] font-semibold text-accent mb-8 animate-[badgePulse_3s_ease-in-out_infinite]"
          >
            <i className="fas fa-bolt" /> {t('hero.badge')}
          </div>

          <h1
            className="text-[clamp(2.5rem,6vw,4.5rem)] font-black leading-[1.1] tracking-[-2px] mb-4"
          >
            {t('hero.titlePart1')}
            <span
              className="text-accent italic relative"
            >
              {t('hero.titleEvery')}
              <span
                className="absolute bottom-1 -left-1 -right-1 h-1.5 bg-accent opacity-25 rounded-[3px]"
              />
            </span>
            {t('hero.titlePart2')}
            <br />
            {t('hero.titlePart3')}
          </h1>

          <p
            className="text-[clamp(1rem,2vw,1.25rem)] text-text-secondary font-normal leading-[1.6]"
          >
            {t('hero.subtitle')}
          </p>

          <div
            className="hero-buttons flex gap-4 flex-wrap mt-8"
          >
            <Link
              to={prefix + '/register'}
              className="btn btn-primary p-[14px_32px] rounded-xl font-semibold text-[0.95rem] border-none cursor-pointer inline-flex items-center gap-2 bg-accent text-white shadow-[0_4px_20px_rgba(255,107,53,0.3)] no-underline"
            >
              {t('hero.ctaStart')}
            </Link>
            <button
              className="btn btn-outline p-[14px_32px] rounded-xl font-semibold text-[0.95rem] cursor-pointer inline-flex items-center gap-2 bg-transparent text-text-primary border-[1.5px] border-border font-[inherit]"
              onClick={() =>
                document
                  .getElementById('how-it-works')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              {t('hero.ctaSeeHow')}
            </button>
          </div>
        </div>

        {/* Right: TryIt widget */}
        <div
          className="hero-right flex-[0_0_640px] min-w-0 mt-20"
        >
          <TryItWidget />
        </div>
      </div>

      {/* Responsive: stack on mobile */}
      <style>{`
        @media (max-width: 900px) {
          .hero { padding: 80px 20px 60px !important; }
          .hero-inner { flex-direction: column !important; gap: 40px !important; }
          .hero-left { text-align: center !important; }
          .hero-buttons { justify-content: center; }
          .hero-right { flex: 1 1 100% !important; width: 100% !important; margin-top: 0 !important; }
        }
      `}</style>
    </section>
  )
}

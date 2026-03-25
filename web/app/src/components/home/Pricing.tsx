import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLocalePath } from '../../hooks/useLocalePath'
import ScrollReveal from '../ScrollReveal'

/* ------------------------------------------------------------------ */
/*  Plan data                                                          */
/* ------------------------------------------------------------------ */
interface Plan {
  name: string
  price: string
  period: string
  features: string[]
  accentFeature?: number  // index of the feature rendered in accent color
  cta: string
  ctaLink: string
  featured?: boolean
}

/* ------------------------------------------------------------------ */
/*  Pricing Component                                                  */
/* ------------------------------------------------------------------ */
export default function Pricing() {
  const { t } = useTranslation()
  const prefix = useLocalePath()

  const plans: Plan[] = [
    {
      name: t('pricing.free'),
      price: '\u20AC0',
      period: t('pricing.forever'),
      features: [
        t('pricing.feat1Hour'),
        t('pricing.featPacketSniffing'),
        t('pricing.featInputInjection'),
        t('pricing.featCommunitySupport'),
      ],
      cta: t('pricing.getStarted'),
      ctaLink: prefix + '/register',
    },
    {
      name: t('pricing.standard'),
      price: '\u20AC5',
      period: t('pricing.perConnection'),
      features: [
        t('pricing.featUnlimited'),
        t('pricing.featAllStreams'),
        t('pricing.featPriority'),
      ],
      accentFeature: 2,
      cta: t('pricing.getStartedArrow'),
      ctaLink: prefix + '/register',
      featured: true,
    },
    {
      name: t('pricing.enterprise'),
      price: t('pricing.custom'),
      period: t('pricing.negotiable'),
      features: [
        t('pricing.featVolume'),
        t('pricing.featDedicated'),
        t('pricing.featBYOH'),
        t('pricing.featDirectSupport'),
      ],
      cta: t('pricing.contactUs'),
      ctaLink: prefix + '/docs',
    },
  ]

  return (
    <section
      id="pricing"
      className="section relative"
    >
      <div className="container max-w-[var(--max-width)] mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <p className="section-label">{t('pricing.label')}</p>
          <h2 className="section-title">
            {t('pricing.title')} <span className="highlight">{t('pricing.titleHighlight')}</span>
          </h2>
          <p className="section-subtitle mx-auto">
            {t('pricing.subtitle')}
          </p>
        </div>

        {/* Cards grid */}
        <div
          className="stagger-children grid grid-cols-3 gap-7 items-start"
        >
          {plans.map((plan, i) => (
            <ScrollReveal key={plan.name} style={{ '--i': i } as React.CSSProperties}>
              <div
                className={`pricing-card${plan.featured ? ' pricing-card-featured' : ''} ${
                  plan.featured ? 'border-[1.5px] border-accent' : 'border-[1.5px] border-border'
                } rounded-[20px] px-8 pt-10 pb-9 relative transition-[border-color,transform] duration-300 overflow-visible`}
                style={
                  plan.featured
                    ? { background: 'linear-gradient(168deg, rgba(255,107,53,0.12) 0%, var(--bg-card) 40%, var(--bg-card) 100%)' }
                    : { background: 'var(--bg-card)' }
                }
              >
                {/* POPULAR badge */}
                {plan.featured && (
                  <div
                    className="absolute -top-[13px] left-1/2 -translate-x-1/2 bg-accent text-white text-[0.68rem] font-[800] tracking-[1.5px] px-[18px] py-1 rounded-full uppercase whitespace-nowrap shadow-[0_4px_16px_rgba(255,107,53,0.35)]"
                  >
                    {t('pricing.popular')}
                  </div>
                )}

                {/* Plan name */}
                <h3
                  className="text-[1.1rem] font-bold text-text-secondary mb-2 uppercase tracking-[1px]"
                >
                  {plan.name}
                </h3>

                {/* Price */}
                <div className="mb-[6px]">
                  <span
                    className="text-[2.8rem] font-black text-text-primary leading-none"
                  >
                    {plan.price}
                  </span>
                </div>
                <p
                  className="text-[0.85rem] text-text-muted mb-7"
                >
                  {plan.period}
                </p>

                {/* Divider */}
                <div
                  className="h-px bg-border mb-6"
                />

                {/* Features */}
                <ul className="list-none p-0 mt-0 mb-8">
                  {plan.features.map((feat, fi) => (
                    <li
                      key={fi}
                      className={`flex items-center gap-[10px] text-[0.9rem] leading-[1.4] mb-[14px] ${
                        plan.accentFeature === fi
                          ? 'text-accent font-semibold'
                          : 'text-text-secondary font-normal'
                      }`}
                    >
                      <i className="fas fa-check text-rr-green text-[0.75rem] shrink-0" />
                      {feat}
                    </li>
                  ))}
                </ul>

                {/* CTA button */}
                <Link
                  to={plan.ctaLink}
                  className={`${plan.featured ? 'btn-accent' : 'btn-ghost'} block text-center py-[14px] rounded-xl font-bold text-[0.95rem] no-underline transition-[background,border-color,transform] duration-200 ${
                    plan.featured
                      ? 'bg-accent text-white border-none shadow-[0_4px_20px_rgba(255,107,53,0.3)]'
                      : 'bg-transparent text-text-primary border-[1.5px] border-border'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>

      {/* Hover styles */}
      <style>{`
        .pricing-card {
          cursor: default;
        }
        .pricing-card:hover {
          border-color: var(--accent) !important;
          transform: translateY(-4px);
        }
        .btn-ghost:hover {
          border-color: var(--accent) !important;
          color: var(--accent) !important;
        }
        .btn-accent:hover {
          background: var(--accent-dim) !important;
          transform: translateY(-1px);
        }
        @media (max-width: 900px) {
          #pricing .stagger-children {
            grid-template-columns: 1fr !important;
            max-width: 420px;
            margin: 0 auto;
          }
        }
      `}</style>
    </section>
  )
}

import { Link } from 'react-router-dom'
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

const plans: Plan[] = [
  {
    name: 'Free',
    price: '\u20AC0',
    period: 'forever',
    features: [
      '1 hour per day',
      'Packet sniffing',
      'Input injection',
      'Community support',
    ],
    cta: 'Get Started',
    ctaLink: '/register',
  },
  {
    name: 'Standard',
    price: '\u20AC5',
    period: 'per connection/month',
    features: [
      'Unlimited requests',
      'All data streams',
      'Priority support',
    ],
    accentFeature: 2,
    cta: 'Get Started \u2192',
    ctaLink: '/register',
    featured: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: 'negotiable',
    features: [
      'Volume discounts',
      'Dedicated infrastructure',
      'Bring your own hardware',
      'Direct engineering support',
    ],
    cta: 'Contact Us',
    ctaLink: '/docs',
  },
]

/* ------------------------------------------------------------------ */
/*  Pricing Component                                                  */
/* ------------------------------------------------------------------ */
export default function Pricing() {
  return (
    <section
      id="pricing"
      className="section"
      style={{ position: 'relative' }}
    >
      <div className="container" style={{ maxWidth: 'var(--max-width)', margin: '0 auto', padding: '0 24px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <p className="section-label">Pricing</p>
          <h2 className="section-title">
            Simple, transparent <span className="highlight">pricing</span>
          </h2>
          <p className="section-subtitle" style={{ margin: '0 auto' }}>
            Try for free, scale when you need to. No hidden fees.
          </p>
        </div>

        {/* Cards grid */}
        <div
          className="stagger-children"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '28px',
            alignItems: 'start',
          }}
        >
          {plans.map((plan, i) => (
            <ScrollReveal key={plan.name} style={{ '--i': i } as React.CSSProperties}>
              <div
                className={`pricing-card${plan.featured ? ' pricing-card-featured' : ''}`}
                style={{
                  background: plan.featured
                    ? 'linear-gradient(168deg, rgba(255,107,53,0.12) 0%, var(--bg-card) 40%, var(--bg-card) 100%)'
                    : 'var(--bg-card)',
                  border: `1.5px solid ${plan.featured ? 'var(--accent)' : 'var(--border)'}`,
                  borderRadius: '20px',
                  padding: '40px 32px 36px',
                  position: 'relative',
                  transition: 'border-color 0.3s, transform 0.3s',
                  overflow: 'visible',
                }}
              >
                {/* POPULAR badge */}
                {plan.featured && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '-13px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      background: 'var(--accent)',
                      color: '#fff',
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      letterSpacing: '1.5px',
                      padding: '4px 18px',
                      borderRadius: '100px',
                      textTransform: 'uppercase',
                      boxShadow: '0 4px 16px rgba(255,107,53,0.35)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Popular
                  </div>
                )}

                {/* Plan name */}
                <h3
                  style={{
                    fontSize: '1.1rem',
                    fontWeight: 700,
                    color: 'var(--text-secondary)',
                    marginBottom: '8px',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                  }}
                >
                  {plan.name}
                </h3>

                {/* Price */}
                <div style={{ marginBottom: '6px' }}>
                  <span
                    style={{
                      fontSize: '2.8rem',
                      fontWeight: 900,
                      color: 'var(--text-primary)',
                      lineHeight: 1,
                    }}
                  >
                    {plan.price}
                  </span>
                </div>
                <p
                  style={{
                    fontSize: '0.85rem',
                    color: 'var(--text-muted)',
                    marginBottom: '28px',
                  }}
                >
                  {plan.period}
                </p>

                {/* Divider */}
                <div
                  style={{
                    height: '1px',
                    background: 'var(--border)',
                    marginBottom: '24px',
                  }}
                />

                {/* Features */}
                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 32px' }}>
                  {plan.features.map((feat, fi) => (
                    <li
                      key={fi}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        fontSize: '0.9rem',
                        color:
                          plan.accentFeature === fi
                            ? 'var(--accent)'
                            : 'var(--text-secondary)',
                        fontWeight: plan.accentFeature === fi ? 600 : 400,
                        marginBottom: '14px',
                        lineHeight: 1.4,
                      }}
                    >
                      <span
                        style={{
                          color: 'var(--green)',
                          fontWeight: 700,
                          fontSize: '1rem',
                          flexShrink: 0,
                        }}
                      >
                        &#10003;
                      </span>
                      {feat}
                    </li>
                  ))}
                </ul>

                {/* CTA button */}
                <Link
                  to={plan.ctaLink}
                  className={plan.featured ? 'btn-accent' : 'btn-ghost'}
                  style={{
                    display: 'block',
                    textAlign: 'center',
                    padding: '14px 0',
                    borderRadius: '12px',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    textDecoration: 'none',
                    transition: 'background 0.2s, border-color 0.2s, transform 0.15s',
                    ...(plan.featured
                      ? {
                          background: 'var(--accent)',
                          color: '#fff',
                          border: 'none',
                          boxShadow: '0 4px 20px rgba(255,107,53,0.3)',
                        }
                      : {
                          background: 'transparent',
                          color: 'var(--text-primary)',
                          border: '1.5px solid var(--border)',
                        }),
                  }}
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

import { Link } from 'react-router-dom'
import SimpleNav from '../components/SimpleNav'

export default function TosPage() {
  const sections = [
    {
      icon: 'fas fa-file-contract',
      title: '1. Service Description',
      content: (
        <p>
          RailRip ("we", "us", "our") provides an API-based service that enables
          remote execution of software on our cloud infrastructure, delivered to
          end users via encrypted VPN and VNC tunnelling technology. The service is
          intended for software developers and integrators.
        </p>
      ),
    },
    {
      icon: 'fas fa-user-check',
      title: '2. Eligibility & Account',
      content: (
        <p>
          You must be at least 18 years old and legally capable of entering into a
          binding contract to use this service. You are responsible for maintaining
          the confidentiality of your API key and account credentials. You must
          notify us immediately of any unauthorised use.
        </p>
      ),
    },
    {
      icon: 'fas fa-circle-xmark',
      title: '3. Acceptable Use',
      content: (
        <>
          <p>You agree not to use RailRip to:</p>
          <ul
            style={{
              paddingLeft: '20px',
              listStyle: 'disc',
            }}
          >
            <li>
              Violate any applicable local, national, or European Union law or
              regulation;
            </li>
            <li>
              Distribute malicious software or conduct cyberattacks against any
              third party;
            </li>
            <li>
              Infringe the intellectual property rights of any person or entity;
            </li>
            <li>Harass, harm, or threaten any individual;</li>
            <li>
              Attempt to reverse-engineer, decompile, or circumvent our
              infrastructure.
            </li>
          </ul>
          <p>
            We reserve the right to suspend or terminate your account immediately
            for any breach of this section.
          </p>
        </>
      ),
    },
    {
      icon: 'fas fa-credit-card',
      title: '4. Subscription & Payment',
      content: (
        <p>
          Subscriptions are billed monthly or annually as chosen at registration.
          All prices are stated in EUR and inclusive of applicable VAT for EU
          customers. Recurring payments are processed automatically at the start of
          each billing period. You may cancel your subscription at any time;
          cancellation takes effect at the end of the current period with no
          partial refunds unless required by law.
        </p>
      ),
    },
    {
      icon: 'fas fa-rotate-left',
      title: '5. Refund Policy',
      content: (
        <p>
          Under EU consumer law, if you are a consumer (not purchasing for business
          purposes) you have a 14-day right of withdrawal from the date of
          purchase, provided you have not made significant use of the service.
          Requests must be submitted via our support channel within this period.
        </p>
      ),
    },
    {
      icon: 'fas fa-shield-halved',
      title: '6. Limitation of Liability',
      content: (
        <p>
          To the maximum extent permitted by applicable law, RailRip shall not be
          liable for any indirect, incidental, special, or consequential damages
          arising from your use of, or inability to use, the service. Our total
          aggregate liability to you shall not exceed the amount paid by you to
          RailRip in the three months preceding the event giving rise to the claim.
        </p>
      ),
    },
    {
      icon: 'fas fa-screwdriver-wrench',
      title: '7. Service Availability',
      content: (
        <p>
          We target 99.5% monthly uptime but do not provide a guaranteed SLA on
          Standard plans. Planned maintenance will be announced at least 24 hours
          in advance. We reserve the right to modify, suspend, or discontinue any
          aspect of the service with reasonable notice.
        </p>
      ),
    },
    {
      icon: 'fas fa-gavel',
      title: '8. Governing Law',
      content: (
        <p>
          These Terms are governed by the laws of the European Union and the member
          state in which RailRip is registered. Any disputes shall be subject to
          the exclusive jurisdiction of the competent courts of that member state.
          EU consumers retain the right to bring proceedings before the courts of
          their country of domicile and to use the EU Online Dispute Resolution
          platform at{' '}
          <a
            href="https://ec.europa.eu/consumers/odr"
            target="_blank"
            rel="noopener noreferrer"
          >
            ec.europa.eu/consumers/odr
          </a>
          .
        </p>
      ),
    },
    {
      icon: 'fas fa-pen',
      title: '9. Amendments',
      content: (
        <p>
          We may update these Terms from time to time. Material changes will be
          notified by email or via a notice in your dashboard at least 30 days
          before taking effect. Continued use of the service after the effective
          date constitutes acceptance.
        </p>
      ),
    },
    {
      icon: 'fas fa-envelope',
      title: '10. Contact',
      content: (
        <p>
          For questions regarding these Terms please contact us at{' '}
          <a href="mailto:legal@railrip.cloud">legal@railrip.cloud</a>.
        </p>
      ),
    },
  ]

  const sectionH2Style: React.CSSProperties = {
    fontSize: '1.05rem',
    fontWeight: 700,
    color: 'var(--text-primary)',
    marginBottom: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  }

  const sectionPStyle: React.CSSProperties = {
    fontSize: '0.93rem',
    color: 'var(--text-secondary)',
    marginBottom: '10px',
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-primary)',
        color: 'var(--text-primary)',
        lineHeight: 1.7,
      }}
    >
      <SimpleNav />

      <div
        style={{
          maxWidth: '760px',
          margin: '0 auto',
          padding: '64px 24px 100px',
        }}
      >
        {/* Page header */}
        <div
          style={{
            marginBottom: '52px',
            paddingBottom: '36px',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <h1
            style={{
              fontSize: 'clamp(2rem, 4vw, 2.8rem)',
              fontWeight: 900,
              letterSpacing: '-1.5px',
              color: 'var(--text-primary)',
              marginBottom: '10px',
            }}
          >
            Terms of <span style={{ color: 'var(--accent)' }}>Service</span>
          </h1>
          <div
            style={{
              fontSize: '0.83rem',
              color: 'var(--text-muted)',
            }}
          >
            Effective date:{' '}
            <strong style={{ color: 'var(--text-secondary)' }}>
              1 January 2025
            </strong>{' '}
            &nbsp;&middot;&nbsp; Last updated:{' '}
            <strong style={{ color: 'var(--text-secondary)' }}>
              1 June 2025
            </strong>
          </div>
        </div>

        {/* Info box */}
        <div
          style={{
            background: 'rgba(255,107,53,0.06)',
            border: '1px solid rgba(255,107,53,0.18)',
            borderRadius: '10px',
            padding: '16px 20px',
            fontSize: '0.88rem',
            color: 'var(--text-secondary)',
            marginBottom: '36px',
            display: 'flex',
            gap: '12px',
            alignItems: 'flex-start',
          }}
        >
          <i
            className="fas fa-circle-info"
            style={{
              color: 'var(--accent)',
              marginTop: '2px',
              flexShrink: 0,
            }}
          />
          <div>
            These Terms govern your use of the RailRip platform and API. By
            accessing or using our services, you agree to be bound by these Terms.
            If you do not agree, do not use our services.
          </div>
        </div>

        {/* Sections */}
        {sections.map((s) => (
          <section key={s.title} style={{ marginBottom: '40px' }}>
            <h2 style={sectionH2Style}>
              <i
                className={s.icon}
                style={{ color: 'var(--accent)', fontSize: '0.9rem' }}
              />
              {s.title}
            </h2>
            <div style={sectionPStyle}>{s.content}</div>
          </section>
        ))}
      </div>

      {/* Footer */}
      <footer
        style={{
          textAlign: 'center',
          padding: '32px 24px',
          borderTop: '1px solid var(--border)',
          fontSize: '0.8rem',
          color: 'var(--text-muted)',
        }}
      >
        <div style={{ marginBottom: '8px' }}>
          <Link to="/" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
            Home
          </Link>{' '}
          &nbsp;&middot;&nbsp;{' '}
          <Link to="/privacy" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
            Privacy Policy
          </Link>{' '}
          &nbsp;&middot;&nbsp;{' '}
          <Link to="/docs" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
            Docs
          </Link>{' '}
          &nbsp;&middot;&nbsp;{' '}
          <Link to="/register" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
            Get Started
          </Link>
        </div>
        &copy; 2025 RailRip. All rights reserved.
      </footer>

      {/* Train stripe */}
      <div
        style={{
          height: '3px',
          background:
            'repeating-linear-gradient(90deg, var(--accent) 0, var(--accent) 24px, transparent 24px, transparent 32px)',
          opacity: 0.35,
        }}
      />
    </div>
  )
}

import { Link } from 'react-router-dom'
import SimpleNav from '../components/SimpleNav'

export default function PrivacyPage() {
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

  const liStyle: React.CSSProperties = {
    fontSize: '0.93rem',
    color: 'var(--text-secondary)',
    marginBottom: '6px',
  }

  const rightsCards = [
    { icon: 'fas fa-eye', text: 'Right of access to your data' },
    { icon: 'fas fa-pen-to-square', text: 'Right to rectification' },
    {
      icon: 'fas fa-trash',
      text: 'Right to erasure ("right to be forgotten")',
    },
    {
      icon: 'fas fa-pause',
      text: 'Right to restriction of processing',
    },
    { icon: 'fas fa-file-export', text: 'Right to data portability' },
    { icon: 'fas fa-hand', text: 'Right to object to processing' },
  ]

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
            Privacy <span style={{ color: 'var(--accent)' }}>Policy</span>
          </h1>
          <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>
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
            className="fas fa-shield-halved"
            style={{
              color: 'var(--accent)',
              marginTop: '2px',
              flexShrink: 0,
            }}
          />
          <div>
            RailRip is committed to protecting your personal data in accordance
            with the EU General Data Protection Regulation (GDPR, Regulation (EU)
            2016/679). This policy explains what data we collect, why, and your
            rights.
          </div>
        </div>

        {/* 1. Data Controller */}
        <section style={{ marginBottom: '40px' }}>
          <h2 style={sectionH2Style}>
            <i
              className="fas fa-building"
              style={{ color: 'var(--accent)', fontSize: '0.9rem' }}
            />
            1. Data Controller
          </h2>
          <p style={sectionPStyle}>
            The data controller responsible for your personal data is RailRip
            (contact:{' '}
            <a href="mailto:privacy@railrip.cloud">privacy@railrip.cloud</a>).
            For data protection queries or to exercise your rights, please use
            this address.
          </p>
        </section>

        {/* 2. Data We Collect */}
        <section style={{ marginBottom: '40px' }}>
          <h2 style={sectionH2Style}>
            <i
              className="fas fa-database"
              style={{ color: 'var(--accent)', fontSize: '0.9rem' }}
            />
            2. Data We Collect
          </h2>
          <p style={sectionPStyle}>
            We collect only the minimum data necessary to provide our service:
          </p>
          <ul style={{ paddingLeft: '20px', listStyle: 'disc' }}>
            <li style={liStyle}>
              <strong style={{ color: 'var(--text-primary)' }}>
                Account data
              </strong>{' '}
              — email address, password hash, plan details, billing address;
            </li>
            <li style={liStyle}>
              <strong style={{ color: 'var(--text-primary)' }}>
                Payment data
              </strong>{' '}
              — processed by our PCI-DSS-compliant payment processor; we do not
              store full card numbers;
            </li>
            <li style={liStyle}>
              <strong style={{ color: 'var(--text-primary)' }}>
                Usage data
              </strong>{' '}
              — API call logs, session timestamps, error reports, IP address;
            </li>
            <li style={liStyle}>
              <strong style={{ color: 'var(--text-primary)' }}>
                Technical data
              </strong>{' '}
              — browser type, operating system, referrer URL (collected
              automatically for security and analytics).
            </li>
          </ul>
        </section>

        {/* 3. Legal Basis & Purposes */}
        <section style={{ marginBottom: '40px' }}>
          <h2 style={sectionH2Style}>
            <i
              className="fas fa-scale-balanced"
              style={{ color: 'var(--accent)', fontSize: '0.9rem' }}
            />
            3. Legal Basis &amp; Purposes
          </h2>
          <p style={sectionPStyle}>
            We process your personal data on the following legal bases:
          </p>
          <ul style={{ paddingLeft: '20px', listStyle: 'disc' }}>
            <li style={liStyle}>
              <strong style={{ color: 'var(--text-primary)' }}>
                Contract performance (Art. 6(1)(b) GDPR)
              </strong>{' '}
              — to provide and operate the RailRip service, process payments, and
              send transactional emails;
            </li>
            <li style={liStyle}>
              <strong style={{ color: 'var(--text-primary)' }}>
                Legitimate interests (Art. 6(1)(f) GDPR)
              </strong>{' '}
              — for fraud prevention, security monitoring, and service
              improvement;
            </li>
            <li style={liStyle}>
              <strong style={{ color: 'var(--text-primary)' }}>
                Legal obligation (Art. 6(1)(c) GDPR)
              </strong>{' '}
              — to comply with tax, accounting, and other legal requirements;
            </li>
            <li style={liStyle}>
              <strong style={{ color: 'var(--text-primary)' }}>
                Consent (Art. 6(1)(a) GDPR)
              </strong>{' '}
              — for optional marketing communications you opt in to.
            </li>
          </ul>
        </section>

        {/* 4. Data Sharing */}
        <section style={{ marginBottom: '40px' }}>
          <h2 style={sectionH2Style}>
            <i
              className="fas fa-share-nodes"
              style={{ color: 'var(--accent)', fontSize: '0.9rem' }}
            />
            4. Data Sharing
          </h2>
          <p style={sectionPStyle}>
            We do not sell your personal data. We may share data with trusted
            third-party processors strictly necessary to operate the service
            (payment processors, cloud hosting providers, email delivery services).
            All processors are bound by data processing agreements and operate
            under adequate data protection guarantees.
          </p>
          <p style={sectionPStyle}>
            Where processors are located outside the EEA, appropriate safeguards
            (such as EU Standard Contractual Clauses) are in place.
          </p>
        </section>

        {/* 5. Retention */}
        <section style={{ marginBottom: '40px' }}>
          <h2 style={sectionH2Style}>
            <i
              className="fas fa-clock-rotate-left"
              style={{ color: 'var(--accent)', fontSize: '0.9rem' }}
            />
            5. Retention
          </h2>
          <p style={sectionPStyle}>
            Account data is retained for the duration of your subscription and for
            up to 3 years thereafter to comply with legal obligations. Usage logs
            are retained for 90 days. You may request deletion of your account data
            at any time (subject to legal retention requirements).
          </p>
        </section>

        {/* 6. Your Rights Under GDPR */}
        <section style={{ marginBottom: '40px' }}>
          <h2 style={sectionH2Style}>
            <i
              className="fas fa-user-shield"
              style={{ color: 'var(--accent)', fontSize: '0.9rem' }}
            />
            6. Your Rights Under GDPR
          </h2>
          <p style={sectionPStyle}>
            As a data subject you have the following rights:
          </p>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: '14px',
              marginTop: '14px',
            }}
          >
            {rightsCards.map((card) => (
              <div
                key={card.text}
                style={{
                  background: 'rgba(255,255,255,0.025)',
                  border: '1px solid var(--border)',
                  borderRadius: '10px',
                  padding: '14px 16px',
                  fontSize: '0.87rem',
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                }}
              >
                <i
                  className={card.icon}
                  style={{
                    color: 'var(--accent)',
                    marginTop: '1px',
                    fontSize: '0.85rem',
                    flexShrink: 0,
                  }}
                />
                {card.text}
              </div>
            ))}
          </div>
          <p style={{ ...sectionPStyle, marginTop: '16px' }}>
            To exercise any right, contact us at{' '}
            <a href="mailto:privacy@railrip.cloud">privacy@railrip.cloud</a>. We
            will respond within 30 days. You also have the right to lodge a
            complaint with your national supervisory authority.
          </p>
        </section>

        {/* 7. Cookies */}
        <section style={{ marginBottom: '40px' }}>
          <h2 style={sectionH2Style}>
            <i
              className="fas fa-cookie-bite"
              style={{ color: 'var(--accent)', fontSize: '0.9rem' }}
            />
            7. Cookies
          </h2>
          <p style={sectionPStyle}>
            We use strictly necessary cookies for authentication and session
            management. No third-party advertising or tracking cookies are used.
            Analytics cookies (if any) are anonymised and require your consent.
          </p>
        </section>

        {/* 8. Security */}
        <section style={{ marginBottom: '40px' }}>
          <h2 style={sectionH2Style}>
            <i
              className="fas fa-lock"
              style={{ color: 'var(--accent)', fontSize: '0.9rem' }}
            />
            8. Security
          </h2>
          <p style={sectionPStyle}>
            We implement appropriate technical and organisational measures to
            protect your data, including TLS encryption in transit, bcrypt password
            hashing, and regular security audits. No method of transmission over
            the internet is 100% secure; we cannot guarantee absolute security.
          </p>
        </section>

        {/* 9. Changes */}
        <section style={{ marginBottom: '40px' }}>
          <h2 style={sectionH2Style}>
            <i
              className="fas fa-pen"
              style={{ color: 'var(--accent)', fontSize: '0.9rem' }}
            />
            9. Changes to This Policy
          </h2>
          <p style={sectionPStyle}>
            Material changes will be communicated by email or via your dashboard at
            least 30 days before taking effect. The latest version is always
            available at this URL.
          </p>
        </section>

        {/* 10. Contact */}
        <section style={{ marginBottom: '40px' }}>
          <h2 style={sectionH2Style}>
            <i
              className="fas fa-envelope"
              style={{ color: 'var(--accent)', fontSize: '0.9rem' }}
            />
            10. Contact
          </h2>
          <p style={sectionPStyle}>
            For privacy-related queries:{' '}
            <a href="mailto:privacy@railrip.cloud">privacy@railrip.cloud</a>
          </p>
        </section>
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
          <Link
            to="/"
            style={{ color: 'var(--text-muted)', textDecoration: 'none' }}
          >
            Home
          </Link>{' '}
          &nbsp;&middot;&nbsp;{' '}
          <Link
            to="/tos"
            style={{ color: 'var(--text-muted)', textDecoration: 'none' }}
          >
            Terms of Service
          </Link>{' '}
          &nbsp;&middot;&nbsp;{' '}
          <Link
            to="/docs"
            style={{ color: 'var(--text-muted)', textDecoration: 'none' }}
          >
            Docs
          </Link>{' '}
          &nbsp;&middot;&nbsp;{' '}
          <Link
            to="/register"
            style={{ color: 'var(--text-muted)', textDecoration: 'none' }}
          >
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

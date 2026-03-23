import { Link } from 'react-router-dom'
import TrainLogo from './TrainLogo'

export default function Navbar() {
  return (
    <nav
      className="fixed top-0 left-0 right-0 z-[1000]"
      style={{
        background: 'rgba(7, 7, 13, 0.85)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <div
        className="flex items-center justify-between h-[60px]"
        style={{ maxWidth: 'var(--max-width)', margin: '0 auto', padding: '0 24px' }}
      >
        <Link
          to="/"
          className="flex items-center gap-2 text-[1.3rem] font-[800] tracking-tight"
          style={{ color: 'var(--text-primary)', letterSpacing: '-0.5px' }}
        >
          <span className="text-[1.1rem]">
            <TrainLogo size={48} />
          </span>
          Rail<span style={{ color: 'var(--accent)' }}>Rip</span>
        </Link>
        <div className="nav-links flex gap-7 items-center">
          <a href="/#how-it-works" className="text-[0.85rem] font-medium" style={{ color: 'var(--text-secondary)' }}>
            How It Works
          </a>
          <a href="/#use-cases" className="text-[0.85rem] font-medium" style={{ color: 'var(--text-secondary)' }}>
            Use Cases
          </a>
          <a href="/#hero" className="text-[0.85rem] font-medium" style={{ color: 'var(--text-secondary)' }}>
            Try It
          </a>
          <a href="/#pricing" className="text-[0.85rem] font-medium" style={{ color: 'var(--text-secondary)' }}>
            Pricing
          </a>
          <Link to="/docs" className="text-[0.85rem] font-medium" style={{ color: 'var(--text-secondary)' }}>
            Docs
          </Link>
          <a
            href="https://discord.gg/ZnjEDjj6tK"
            target="_blank"
            rel="noopener"
            className="text-[0.85rem] font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            Discord
          </a>
          <Link to="/login" className="text-[0.85rem] font-medium" style={{ color: 'var(--text-secondary)', opacity: 0.75 }}>
            Sign In
          </Link>
          <Link
            to="/register"
            className="text-[0.85rem] font-semibold rounded-lg"
            style={{
              background: 'var(--accent)',
              color: '#fff',
              padding: '8px 18px',
              transition: 'background 0.2s, transform 0.15s',
            }}
          >
            Get API Key
          </Link>
        </div>
      </div>
    </nav>
  )
}

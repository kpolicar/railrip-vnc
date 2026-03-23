import { Link } from 'react-router-dom'
import TrainLogo from './TrainLogo'

export default function SimpleNav() {
  return (
    <nav
      className="flex items-center justify-between sticky top-0 z-[100]"
      style={{
        padding: '18px 40px',
        borderBottom: '1px solid var(--border)',
        background: 'rgba(7,7,13,0.9)',
        backdropFilter: 'blur(12px)',
      }}
    >
      <Link
        to="/"
        className="flex items-center gap-2 text-[1.2rem] font-[800] no-underline"
        style={{ color: 'var(--text-primary)' }}
      >
        <TrainLogo />
        Rail<span style={{ color: 'var(--accent)' }}>Rip</span>
      </Link>
      <Link
        to="/"
        className="flex items-center gap-2 text-[0.85rem] no-underline"
        style={{ color: 'var(--text-secondary)', transition: 'color 0.2s' }}
      >
        <i className="fas fa-arrow-left" />
        Back to home
      </Link>
    </nav>
  )
}

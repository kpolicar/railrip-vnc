import { Link } from 'react-router-dom'
import TrainLogo from './TrainLogo'

export default function Footer() {
  return (
    <footer style={{ borderTop: '1px solid var(--border)', padding: '60px 0 40px', textAlign: 'center' }}>
      <div className="container">
        <div className="text-[1.5rem] font-[800] mb-3">
          <TrainLogo /> Rail<span style={{ color: 'var(--accent)' }}>Rip</span>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          World's first anticheat bypass as a service.
        </p>
        <div className="flex gap-6 justify-center mt-5 flex-wrap">
          <Link to="/docs" style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Docs</Link>
          <Link to="/docs" style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>API Reference</Link>
          <Link to="/docs" style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>GitHub</Link>
          <a href="https://discord.gg/ZnjEDjj6tK" target="_blank" rel="noopener" style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Discord</a>
          <Link to="/tos" style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Terms of Service</Link>
          <Link to="/privacy" style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Privacy Policy</Link>
          <a href="#" style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Contact</a>
        </div>
        <p style={{ marginTop: '32px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          &copy; 2026 RailRip. All rights reserved.
        </p>
      </div>
    </footer>
  )
}

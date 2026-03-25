import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLocalePath, useLocale } from '../hooks/useLocalePath'
import TrainLogo from './TrainLogo'

export default function SimpleNav() {
  const { t } = useTranslation()
  const prefix = useLocalePath()
  const locale = useLocale()
  const location = useLocation()

  const switchLocale = () => {
    const path = location.pathname
    if (locale === 'en') {
      window.location.href = '/ru' + path
    } else {
      window.location.href = path.replace(/^\/ru/, '') || '/'
    }
  }

  return (
    <nav className="flex items-center justify-between sticky top-0 z-[100] px-10 py-[18px] border-b border-border bg-[rgba(7,7,13,0.9)] backdrop-blur-[12px]">
      <Link
        to={prefix + '/'}
        className="flex items-center gap-2 text-[1.2rem] font-[800] no-underline text-text-primary"
      >
        <TrainLogo />
        Rail<span className="text-accent">Rip</span>
      </Link>
      <div className="flex items-center gap-4">
        <button
          onClick={switchLocale}
          className="text-[0.8rem] font-semibold bg-[rgba(255,255,255,0.06)] border border-border rounded-md px-[10px] py-1 text-text-secondary cursor-pointer font-inherit transition-[border-color] duration-200"
        >
          {locale === 'en' ? 'RU' : 'EN'}
        </button>
        <Link
          to={prefix + '/'}
          className="flex items-center gap-2 text-[0.85rem] no-underline text-text-secondary transition-colors duration-200"
        >
          <i className="fas fa-arrow-left" />
          {t('nav.backToHome')}
        </Link>
      </div>
    </nav>
  )
}

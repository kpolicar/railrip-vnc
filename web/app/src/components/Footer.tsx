import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLocalePath } from '../hooks/useLocalePath'
import TrainLogo from './TrainLogo'

export default function Footer() {
  const { t } = useTranslation()
  const prefix = useLocalePath()

  return (
    <footer className="border-t border-border pt-[60px] pb-10 text-center">
      <div className="container">
        <div className="text-[1.5rem] font-[800] mb-3">
          <TrainLogo /> Rail<span className="text-accent">Rip</span>
        </div>
        <p className="text-text-muted text-[0.85rem]">
          {t('footer.tagline')}
        </p>
        <div className="flex gap-6 justify-center mt-5 flex-wrap">
          <Link to={prefix + '/docs'} className="text-text-muted text-[0.85rem]">{t('nav.docs')}</Link>
          <Link to={prefix + '/docs'} className="text-text-muted text-[0.85rem]">{t('footer.apiReference')}</Link>
          <Link to={prefix + '/docs'} className="text-text-muted text-[0.85rem]">{t('footer.github')}</Link>
          <a href="https://discord.gg/ZnjEDjj6tK" target="_blank" rel="noopener" className="text-text-muted text-[0.85rem]">{t('nav.discord')}</a>
          <Link to={prefix + '/tos'} className="text-text-muted text-[0.85rem]">{t('footer.termsOfService')}</Link>
          <Link to={prefix + '/privacy'} className="text-text-muted text-[0.85rem]">{t('footer.privacyPolicy')}</Link>
          <a href="#" className="text-text-muted text-[0.85rem]">{t('footer.contact')}</a>
        </div>
        <p className="mt-8 text-[0.75rem] text-text-muted">
          {t('footer.copyright')}
        </p>
      </div>
    </footer>
  )
}

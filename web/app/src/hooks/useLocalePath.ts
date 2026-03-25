import { useTranslation } from 'react-i18next'

/** Returns the locale prefix for links: "" for English, "/ru" for Russian. */
export function useLocalePath() {
  const { i18n } = useTranslation()
  return i18n.language === 'ru' ? '/ru' : ''
}

/** Returns the current locale ("en" or "ru"). */
export function useLocale() {
  const { i18n } = useTranslation()
  return i18n.language === 'ru' ? 'ru' : 'en'
}

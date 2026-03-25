import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom'
import { ClerkProvider } from '@clerk/clerk-react'
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import './i18n'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import TosPage from './pages/TosPage'
import PrivacyPage from './pages/PrivacyPage'
import DocsPage from './pages/DocsPage'

const CLERK_KEY = import.meta.env.RAILRIP_CLERK_PUBLISHABLE_KEY || ''

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function LocaleLayout({ locale }: { locale: 'en' | 'ru' }) {
  const { i18n } = useTranslation()
  useEffect(() => {
    if (i18n.language !== locale) {
      i18n.changeLanguage(locale)
    }
    document.documentElement.lang = locale
  }, [locale, i18n])
  return <Outlet />
}

function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* English routes */}
        <Route element={<LocaleLayout locale="en" />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/tos" element={<TosPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/docs" element={<DocsPage />} />
        </Route>

        {/* Russian routes */}
        <Route element={<LocaleLayout locale="ru" />}>
          <Route path="/ru" element={<HomePage />} />
          <Route path="/ru/login" element={<LoginPage />} />
          <Route path="/ru/register" element={<RegisterPage />} />
          <Route path="/ru/tos" element={<TosPage />} />
          <Route path="/ru/privacy" element={<PrivacyPage />} />
          <Route path="/ru/docs" element={<DocsPage />} />
        </Route>
      </Routes>
    </>
  )
}

export default function App() {
  if (CLERK_KEY) {
    return (
      <ClerkProvider publishableKey={CLERK_KEY}>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </ClerkProvider>
    )
  }

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}

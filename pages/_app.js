import '../styles/globals.css'
import { useEffect } from 'react'

export default function App({ Component, pageProps }) {
  useEffect(() => {
    const applyTheme = (isDark) => {
      document.documentElement.classList.toggle('dark', isDark)
      document.body.classList.toggle('dark', isDark)
    }

    const savedDarkMode = localStorage.getItem('darkMode') === 'true'
    applyTheme(savedDarkMode)

    const handleStorage = (event) => {
      if (event.key === 'darkMode') {
        applyTheme(event.newValue === 'true')
      }
    }

    const handleThemeChange = (event) => {
      applyTheme(Boolean(event.detail?.dark))
    }

    window.addEventListener('storage', handleStorage)
    window.addEventListener('theme-change', handleThemeChange)

    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener('theme-change', handleThemeChange)
    }
  }, [])

  return <Component {...pageProps} />
}

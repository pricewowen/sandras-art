'use client'

// Footer light and dark mode toggle backed by localStorage and data-theme.
// ThemeScript in root <head> already stamped data-theme before paint.
// This control syncs after hydration and persists the next choice for later visits.
import { useEffect, useState } from 'react'
import {
  THEME_STORAGE_KEY,
  applyTheme,
  getStoredTheme,
  getSystemTheme,
  type ThemePreference,
} from '@/lib/ui'

// Shown when the current theme is dark. Clicking switches back to light.
function SunIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
      className="site-footer__theme-icon"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  )
}

// Shown when the current theme is light. Clicking switches to dark.
function MoonIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
      className="site-footer__theme-icon"
    >
      <path d="M20 14.5A7.5 7.5 0 0 1 9.5 4 6.5 6.5 0 1 0 20 14.5Z" />
    </svg>
  )
}

// Resolve the effective theme after hydration without flashing the wrong icon.
function readEffectiveTheme(): ThemePreference {
  const stored = getStoredTheme()
  if (stored) return stored

  // ThemeScript may have already stamped data-theme before hydration.
  const attr = document.documentElement.getAttribute('data-theme')
  if (attr === 'light' || attr === 'dark') return attr

  return getSystemTheme()
}

/** Footer control that flips light and dark mode and persists the choice. */
export default function ThemeToggle() {
  // Default light until mounted. ThemeScript may already have stamped dark on <html>.
  const [theme, setTheme] = useState<ThemePreference>('light')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setTheme(readEffectiveTheme())
    setMounted(true)

    const media = window.matchMedia('(prefers-color-scheme: dark)')
    // Follow system theme only when the user has not stored a preference.
    const onSystemChange = () => {
      if (!getStoredTheme()) {
        const next = media.matches ? 'dark' : 'light'
        applyTheme(next)
        setTheme(next)
      }
    }

    media.addEventListener('change', onSystemChange)
    return () => media.removeEventListener('change', onSystemChange)
  }, [])

  const toggleTheme = () => {
    const next: ThemePreference = theme === 'dark' ? 'light' : 'dark'

    // Persist the choice then stamp data-theme on <html> for CSS variables.
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // Private mode or quota errors. Theme still applies for this session.
    }

    applyTheme(next)
    setTheme(next)
  }

  const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
  const text = theme === 'dark' ? 'Light mode' : 'Dark mode'

  // Disabled until mounted so label and aria-pressed match the hydrated theme.
  return (
    <button
      type="button"
      className="site-footer__theme-toggle"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={theme === 'dark'}
      disabled={!mounted}
    >
      {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
      <span>{text}</span>
    </button>
  )
}

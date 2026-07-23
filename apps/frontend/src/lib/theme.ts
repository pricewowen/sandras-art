// localStorage key for persisting light or dark theme preference.
export const THEME_STORAGE_KEY = 'theme'

export type ThemePreference = 'light' | 'dark'

// Read the OS color scheme when no saved preference exists.
export function getSystemTheme(): ThemePreference {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

// Return saved theme from localStorage or null when unset or blocked.
export function getStoredTheme(): ThemePreference | null {
  if (typeof window === 'undefined') return null

  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    return stored === 'light' || stored === 'dark' ? stored : null
  } catch {
    return null
  }
}

// ThemeToggle and ThemeScript both stamp data-theme for CSS variable switches.
export function applyTheme(theme: ThemePreference) {
  document.documentElement.setAttribute('data-theme', theme)
}

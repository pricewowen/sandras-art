// localStorage key for persisting light or dark theme preference.
// Theme is client-only. It never goes to the gateway or auth-service.
export const THEME_STORAGE_KEY = 'theme'

export type ThemePreference = 'light' | 'dark'

// Read the OS color scheme when no saved preference exists.
export function getSystemTheme(): ThemePreference {
  // SSR defaults to light. Client reads prefers-color-scheme on the window.
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

// Return saved theme from localStorage or null when unset or blocked.
export function getStoredTheme(): ThemePreference | null {
  if (typeof window === 'undefined') return null

  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    // Ignore unexpected values so a corrupt store falls back to system theme.
    return stored === 'light' || stored === 'dark' ? stored : null
  } catch {
    // Private mode or blocked storage becomes null.
    return null
  }
}

// ThemeToggle and ThemeScript both stamp data-theme for CSS variable switches.
export function applyTheme(theme: ThemePreference) {
  // data-theme drives CSS custom properties on the document root.
  // ThemeScript runs early so the first paint matches the saved preference.
  document.documentElement.setAttribute('data-theme', theme)
}

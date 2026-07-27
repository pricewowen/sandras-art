// Runs in <head> before React hydrates so the first paint matches stored theme.
import { THEME_STORAGE_KEY } from '@/lib/theme'

// Inline script reads localStorage then falls back to prefers-color-scheme dark.
const themeScript = `
(function () {
  try {
    var stored = localStorage.getItem('${THEME_STORAGE_KEY}');
    if (stored === 'light' || stored === 'dark') {
      document.documentElement.setAttribute('data-theme', stored);
      return;
    }
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  } catch (e) {}
})();
`

/**
 * Injected once from root layout.
 * No client bundle is needed for this first-paint theme flash guard.
 */
export default function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: themeScript }} />
}

// Runs in <head> before first paint and before React hydrates.
// Stamps data-theme on <html> so CSS variables match stored or system preference
// on the very first frame. Without this, ThemeToggle would flash the wrong mode
// until the client bundle mounts and reads localStorage.
import { THEME_STORAGE_KEY } from '@/lib/ui'

// Inline IIFE. Must stay synchronous and tiny so it finishes before paint.
// Order: stored light or dark wins, then prefers-color-scheme dark, else leave unset (light CSS default).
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
 * Injected once from root layout inside <head>.
 * No client bundle is needed for this first-paint theme flash guard.
 * ThemeToggle later reads the same THEME_STORAGE_KEY and may rewrite data-theme.
 */
export default function ThemeScript() {
  // dangerouslySetInnerHTML is required so the script runs in <head> before hydration.
  // A useEffect in ThemeToggle would be too late and would flash.
  return <script dangerouslySetInnerHTML={{ __html: themeScript }} />
}

import { THEME_STORAGE_KEY } from '@/lib/theme'

// Inline script runs before paint so localStorage or system preference sets data-theme early.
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

export default function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: themeScript }} />
}

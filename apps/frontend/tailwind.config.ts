import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  safelist: ['home-band--light', 'home-band--dark', 'home-band--black'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--color-bg)',
        header: 'var(--color-header-bg)',
        'header-text': 'var(--color-header-text)',
        text: 'var(--color-text)',
        accent: 'var(--color-text-on-accent)',
        border: 'var(--color-border)',
        'border-strong': 'var(--color-border-strong)',
        error: 'var(--color-error)',
        'error-bg': 'var(--color-error-bg)',
        success: 'var(--color-success)',
        'success-bg': 'var(--color-success-bg)',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-ui)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        md: 'var(--radius-md)',
      },
      maxWidth: {
        page: 'var(--container-max)',
      },
    },
  },
  plugins: [],
}

export default config

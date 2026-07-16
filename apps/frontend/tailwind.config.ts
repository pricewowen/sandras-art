import type { Config } from 'tailwindcss'

/** Tailwind default spacing scale expressed in px (1 unit = 4px). */
const spacingPx: Record<string, string> = {
  px: '1px',
  0: '0px',
  0.5: '2px',
  1: '4px',
  1.5: '6px',
  2: '8px',
  2.5: '10px',
  3: '12px',
  3.5: '14px',
  4: '16px',
  5: '20px',
  6: '24px',
  7: '28px',
  8: '32px',
  9: '36px',
  10: '40px',
  11: '44px',
  12: '48px',
  14: '56px',
  16: '64px',
  20: '80px',
  24: '96px',
  28: '112px',
  32: '128px',
  36: '144px',
  40: '160px',
  44: '176px',
  48: '192px',
  52: '208px',
  56: '224px',
  60: '240px',
  64: '256px',
  72: '288px',
  80: '320px',
  96: '384px',
}

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    spacing: spacingPx,
    extend: {
      colors: {
        bg: 'var(--color-bg)',
        header: 'var(--color-header-bg)',
        'header-text': 'var(--color-header-text)',
        text: 'var(--color-text)',
        accent: 'var(--color-accent)',
        'accent-soft': 'var(--color-accent-soft)',
        umber: 'var(--color-umber)',
        ochre: 'var(--color-ochre)',
        'surface-alt': 'var(--color-surface-alt)',
        'surface-warm': 'var(--color-surface-warm)',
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
      /* Site type scale only — 16/24/32/40/48. Maps Tailwind text-* to those tokens. */
      fontSize: {
        xs: ['var(--font-size-sm)', { lineHeight: '1.4' }],
        sm: ['var(--font-size-sm)', { lineHeight: '1.4' }],
        base: ['var(--font-size-sm)', { lineHeight: '1.5' }],
        lg: ['var(--font-size-md)', { lineHeight: '1.4' }],
        xl: ['var(--font-size-md)', { lineHeight: '1.3' }],
        '2xl': ['var(--font-size-md)', { lineHeight: '1.25' }],
        '3xl': ['var(--font-size-lg)', { lineHeight: '1.2' }],
        '4xl': ['var(--font-size-xl)', { lineHeight: '1.15' }],
        '5xl': ['var(--font-size-2xl)', { lineHeight: '1.1' }],
        '6xl': ['var(--font-size-2xl)', { lineHeight: '1.1' }],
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

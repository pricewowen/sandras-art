import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        wood: {
          50: '#faf6f1', 100: '#f0e6d6', 200: '#dcc8a8',
          300: '#c8a87a', 400: '#b4884c', 500: '#8b6635',
          600: '#6e4f28', 700: '#51391c', 800: '#342310',
        },
      },
      fontFamily: {
        serif: ['Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}
export default config

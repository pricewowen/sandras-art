module.exports = {
  plugins: {
    // Must run before tailwindcss so local @import partials (see src/styles/*.css)
    // are inlined before Tailwind expands @tailwind base/components/utilities.
    // Without this, Turbopack/webpack reject @import placed after @tailwind
    // directives because Tailwind replaces them in place with real CSS rules.
    'postcss-import': {},
    tailwindcss: {},
    autoprefixer: {},
  },
}

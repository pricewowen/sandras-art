// Alternating section background token for home and other marketing chrome.
// light and dark map to CSS variables on .home-band--light and .home-band--dark.
export type HomeBand = 'light' | 'dark'

// Alternating light and dark section backgrounds on the home page.
// Pure presentation helpers. No data fetch or role checks.
const BAND_BASE: Record<HomeBand, string> = {
  // Base class plus modifier so marketing CSS can style both surfaces.
  light: 'home-band home-band--light',
  dark: 'home-band home-band--dark',
}

function homeBandClass(band: HomeBand) {
  // Resolve the CSS class pair for the requested band.
  return BAND_BASE[band]
}

export function homeSectionAttrs(band: HomeBand) {
  // Spread onto section elements for consistent home band styling.
  // Also reused by shop, portfolio, detail, account, and checkout result pages for the same chrome.
  return { className: homeBandClass(band) }
}

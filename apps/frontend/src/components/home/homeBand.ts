export type HomeBand = 'light' | 'dark'

// Alternating light and dark section backgrounds on the home page
const BAND_BASE: Record<HomeBand, string> = {
  light: 'home-band home-band--light',
  dark: 'home-band home-band--dark',
}

function homeBandClass(band: HomeBand) {
  return BAND_BASE[band]
}

export function homeSectionAttrs(band: HomeBand) {
  // Spread onto section elements for consistent home band styling
  return { className: homeBandClass(band) }
}

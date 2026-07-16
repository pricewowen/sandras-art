export type HomeBand = 'light' | 'dark'

const BAND_BASE: Record<HomeBand, string> = {
  light: 'home-band home-band--light',
  dark: 'home-band home-band--dark',
}

function homeBandClass(band: HomeBand) {
  return BAND_BASE[band]
}

export function homeSectionAttrs(band: HomeBand) {
  return { className: homeBandClass(band) }
}

export type HomeBand = 'light' | 'dark' | 'black'

const BAND_BASE: Record<HomeBand, string> = {
  light: 'index-section home-band home-band--light',
  dark: 'index-section home-band home-band--dark',
  black: 'index-section home-band home-band--black',
}

export function homeBandClass(
  band: HomeBand,
  options?: { small?: boolean; flush?: boolean; headerOffset?: boolean },
) {
  const classes = [BAND_BASE[band]]
  if (options?.small) classes.push('home-band--small')
  if (options?.flush) classes.push('home-band--flush')
  if (band === 'black' && options?.headerOffset) classes.push('home-band--black-offset')
  return classes.join(' ')
}

export function homeSectionAttrs(
  band: HomeBand,
  options?: { small?: boolean; flush?: boolean; headerOffset?: boolean },
) {
  return { className: homeBandClass(band, options) }
}

// Shared site-wide asset when media is missing or fails to load.
// ImageWithFallback, galleries, and video heroes swap broken URLs to this path.
// mapArtworkToUi also uses this when an ApiArtwork has no usable image URLs.
export const MISSING_MEDIA_SRC = '/images/placeholders/missing-media.svg'

// Accessible alt text paired with the missing-media SVG on ImageWithFallback.
// Keep this short. It is decorative fallback copy, not a real artwork title.
export const MISSING_MEDIA_ALT = 'Missing media'

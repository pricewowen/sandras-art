import { formatCreatedDate, toDateKey } from '@/lib/format'
import { formatPrice } from '@/lib/format'
import type { UiArtwork } from '@/types/artwork'

// Shared free-text tokens for header searchSite and browse q= (server or legacy client).
// Fields come from UiArtwork after mapArtworkToUi, not raw ApiArtwork DTOs.

/** Unify dimension separators so typed "24 x 8" matches stored "24 × 8". */
function normalizeSearchText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[×✕✖⨯]/g, ' x ')
    .replace(/\s+/g, ' ')
}

/** Date strings users might type into free-text search (year, month names, ISO, etc.). */
function dateSearchTokens(isoDate: string): string[] {
  // Normalize to YYYY-MM-DD. Missing or invalid dates yield no tokens.
  const key = toDateKey(isoDate)
  if (!key) return []

  // Noon local keeps month and day stable when parsing date-only strings.
  const date = new Date(isoDate.includes('T') ? isoDate : `${isoDate}T12:00:00`)
  if (!Number.isFinite(date.getTime())) return [key]

  const year = String(date.getFullYear())
  const month = date.getMonth() + 1
  const day = date.getDate()
  // Long and short month names so "July" and "Jul" both match.
  const monthLong = date.toLocaleDateString('en-US', { month: 'long' })
  const monthShort = date.toLocaleDateString('en-US', { month: 'short' })
  const dayPad = String(day).padStart(2, '0')
  const monthPad = String(month).padStart(2, '0')
  // Same label the UI shows on portfolio cards.
  const longLabel = formatCreatedDate(isoDate)

  // Each token joins the haystack so typed dates can hit listedAt in many formats.
  return [
    key,
    year,
    monthLong,
    monthShort,
    String(day),
    dayPad,
    `${monthLong} ${year}`,
    `${monthShort} ${year}`,
    `${monthLong} ${day}`,
    `${monthShort} ${day}`,
    `${monthLong} ${day}, ${year}`,
    `${monthShort} ${day}, ${year}`,
    longLabel ?? '',
    `${month}/${day}/${year}`,
    `${monthPad}/${dayPad}/${year}`,
    `${month}-${dayPad}-${year}`,
  ]
}

/** Individual searchable fragments for one artwork (shared by header + browse). */
function artworkSearchParts(artwork: UiArtwork): string[] {
  // Sold shop pieces add an explicit sold token for free-text queries.
  const sold = artwork.listingType === 'shop' && artwork.status === 'Sold'
  // Shop prices contribute both raw number and formatted currency strings.
  const priceParts =
    artwork.listingType === 'shop' && artwork.price > 0
      ? [String(artwork.price), formatPrice(artwork.price)]
      : []

  // Title, category, size, status, style, and dates all feed header search and browse ?q=.
  // Fields come from UiArtwork after mapArtworkToUi, not raw API DTOs.
  // Keep aligned with artwork-service freeTextMatch public columns (no soft-delete fields).
  // Normalize × so "24 x 8" tokens match stored dimension display strings.
  return [
    artwork.title,
    artwork.category,
    ...artwork.materials,
    ...artwork.styles,
    artwork.dimensions,
    artwork.description,
    artwork.status,
    artwork.listingType,
    artwork.shape ?? '',
    artwork.width ?? '',
    artwork.height ?? '',
    artwork.diameter ?? '',
    artwork.dimUnit ?? '',
    artwork.id,
    sold ? 'sold' : '',
    artwork.status === 'Available' ? 'available' : '',
    ...priceParts,
    ...dateSearchTokens(artwork.listedAt),
  ].filter((part) => part.trim().length > 0)
}

/** Lowercase haystack used for contains / token matching. */
export function artworkSearchHaystack(artwork: UiArtwork): string {
  // One lowercase string goes to searchSite scoring and browse filter AND checks.
  return normalizeSearchText(artworkSearchParts(artwork).join(' '))
}

/** Split a free-text query into lowercase tokens (AND semantics). */
export function searchQueryTokens(query: string): string[] {
  // Spaces split into tokens. Every remaining token must match for a hit.
  // Lone "x" / "by" are dimension separators ("24 x 8", "24 by 8"), not required needles.
  return normalizeSearchText(query)
    .split(/\s+/)
    .filter(Boolean)
    .filter((token) => token !== 'x' && token !== 'by')
}

import { loadListingCatalog } from '@/lib/search/catalog'
import type { UiArtwork } from '@/types/artwork'

// Similar pieces on detail pages ranked from the live shop catalog cache.
// Catalog items are UiArtwork rows from mapArtworksToUi after artwork-service pages load.
/** Treat category + medium materials as matching tags. */
function artworkTags(artwork: UiArtwork): Set<string> {
  const tags = new Set<string>()
  const category = artwork.category.trim().toLowerCase()
  if (category) tags.add(category)

  // Medium splits on commas and symbols so walnut/epoxy blends yield multiple tags.
  artwork.medium
    .toLowerCase()
    .split(/[,/&+|]+/)
    .map((token) => token.trim())
    .filter(Boolean)
    .forEach((token) => tags.add(token))

  return tags
}

function sharedTagCount(seed: UiArtwork, candidate: UiArtwork): number {
  const seedTags = artworkTags(seed)
  let shared = 0
  // Count overlapping category and medium tokens between two UI artworks.
  artworkTags(candidate).forEach((tag) => {
    if (seedTags.has(tag)) shared += 1
  })
  return shared
}

function dimensionArea(artwork: UiArtwork): number | null {
  const dims = artwork.dimensions ?? ''
  const nums =
    dims
      .match(/(\d+(?:\.\d+)?)/g)
      ?.map(Number)
      .filter((n) => Number.isFinite(n) && n > 0) ?? []

  // Prefer structured shape fields then fall back to parsed dimensions text.
  if (artwork.shape === 'circle' || artwork.diameter) {
    const d = Number(artwork.diameter)
    if (Number.isFinite(d) && d > 0) return Math.PI * (d / 2) ** 2
  }

  const width = Number(artwork.width)
  const height = Number(artwork.height)
  if (Number.isFinite(width) && width > 0 && Number.isFinite(height) && height > 0) {
    return width * height
  }

  // Two numbers become a rectangle area. One number is treated as a diameter.
  if (nums.length >= 2) return nums[0]! * nums[1]!
  if (nums.length === 1) return Math.PI * (nums[0]! / 2) ** 2
  return null
}

/** Rank primarily by shared tags with price and size as light tie-breakers. */
function similarityScore(seed: UiArtwork, candidate: UiArtwork): number {
  let score = sharedTagCount(seed, candidate) * 100

  if (seed.price > 0 && candidate.price > 0) {
    const ratio = Math.min(seed.price, candidate.price) / Math.max(seed.price, candidate.price)
    // Nudge score when prices are in a similar band.
    score += ratio * 10
  }

  const seedArea = dimensionArea(seed)
  const candidateArea = dimensionArea(candidate)
  if (seedArea && candidateArea) {
    const ratio = Math.min(seedArea, candidateArea) / Math.max(seedArea, candidateArea)
    // Smaller size proximity bonus after tags and price.
    score += ratio * 5
  }

  return score
}

/**
 * Available shop pieces only (for both shop and portfolio detail pages),
 * sorted by most matching tags.
 */
export async function getSimilarArtworks(seed: UiArtwork, size = 10): Promise<UiArtwork[]> {
  try {
    // Force refresh because RSC may hold a stale shop catalog from a prior request.
    const { items: catalog } = await loadListingCatalog('shop', { force: true })
    return catalog
      // Exclude the current piece and any sold shop listings.
      .filter((artwork) => artwork.id !== seed.id && artwork.status === 'Available')
      .map((artwork) => ({
        artwork,
        shared: sharedTagCount(seed, artwork),
        score: similarityScore(seed, artwork),
      }))
      .sort(
        (a, b) =>
          // Shared tags first, then composite score, then title for a stable order.
          b.shared - a.shared ||
          b.score - a.score ||
          a.artwork.title.localeCompare(b.artwork.title),
      )
      .slice(0, size)
      .map(({ artwork }) => artwork)
  } catch {
    // Soft-fail so a detail page still renders without related rails.
    return []
  }
}

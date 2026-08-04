import { getArtworks } from '@/lib/api'
import { emptyBrowseFilters } from '@/lib/browse/browseQuery'
import { mapArtworksToUi } from '@/lib/mappers/artwork'
import type { UiArtwork } from '@/types/artwork'

// Similar pieces on detail pages ranked from one page of available shop listings.
// Avoids looping the full catalog. Similarity is scored client-side on the sample.
// Hop: getArtworks (BFF then gateway then artwork-service), then mapArtworksToUi, then score.

// Treat category plus material tags as matching tags.
function artworkTags(artwork: UiArtwork): Set<string> {
  const tags = new Set<string>()
  // Category label from mapArtworkToUi (Wall Art, Tables, Other).
  const category = artwork.category.trim().toLowerCase()
  if (category) tags.add(category)

  for (const material of artwork.materials) {
    const token = material.trim().toLowerCase()
    if (token) tags.add(token)
  }
  for (const style of artwork.styles) {
    const token = style.trim().toLowerCase()
    if (token) tags.add(token)
  }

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
  // Pull every positive number out of the free-text dimensions string as a fallback.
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
  // No usable size. Similarity scoring skips the size bonus.
  return null
}

// Rank primarily by shared tags with price and size as light tie-breakers.
function similarityScore(seed: UiArtwork, candidate: UiArtwork): number {
  // Tag overlap dominates. Price and size only nudge near ties.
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

// Available shop pieces only (for both shop and portfolio detail pages),
// sorted by most matching tags.
export async function getSimilarArtworks(seed: UiArtwork, size = 10): Promise<UiArtwork[]> {
  try {
    // One gateway page of available shop works is enough for a related rail.
    const res = await getArtworks({
      listing: 'shop',
      shopStatus: 'available',
      // Empty filters keep the sample broad. Scoring narrows it client-side.
      filters: emptyBrowseFilters(),
      page: 0,
      size: 24,
    })
    // Soft-fail from the API helper yields an empty related rail.
    if (!res) return []
    // ApiArtwork page becomes UiArtwork rows before client-side ranking.
    const catalog = mapArtworksToUi(res.data.items)
    return catalog
      // Never recommend the current piece. Sold shop rows also drop out.
      .filter((artwork) => artwork.id !== seed.id && artwork.status === 'Available')
      .map((artwork) => ({
        artwork,
        shared: sharedTagCount(seed, artwork),
        score: similarityScore(seed, artwork),
      }))
      .sort(
        (a, b) =>
          // Shared tags first, then composite score, then title for stability.
          b.shared - a.shared ||
          b.score - a.score ||
          a.artwork.title.localeCompare(b.artwork.title),
      )
      .slice(0, size)
      .map(({ artwork }) => artwork)
  } catch {
    // Unexpected throw still soft-fails so detail pages keep rendering.
    return []
  }
}

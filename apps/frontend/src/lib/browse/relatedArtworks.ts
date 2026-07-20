import { loadListingCatalog } from '@/lib/search/catalog'
import type { Artwork } from '@/types/artwork'

/** Treat category + medium materials as matching tags. */
function artworkTags(artwork: Artwork): Set<string> {
  const tags = new Set<string>()
  const category = artwork.category.trim().toLowerCase()
  if (category) tags.add(category)

  artwork.medium
    .toLowerCase()
    .split(/[,/&+|]+/)
    .map((token) => token.trim())
    .filter(Boolean)
    .forEach((token) => tags.add(token))

  return tags
}

function sharedTagCount(seed: Artwork, candidate: Artwork): number {
  const seedTags = artworkTags(seed)
  let shared = 0
  artworkTags(candidate).forEach((tag) => {
    if (seedTags.has(tag)) shared += 1
  })
  return shared
}

function dimensionArea(dimensions: string): number | null {
  const nums =
    dimensions
      .match(/[\d.]+/g)
      ?.map(Number)
      .filter((n) => Number.isFinite(n) && n > 0) ?? []
  if (nums.length < 2) return null
  return nums[0] * nums[1]
}

/** Rank primarily by shared tags with price and size as light tie-breakers. */
function similarityScore(seed: Artwork, candidate: Artwork): number {
  let score = sharedTagCount(seed, candidate) * 100

  if (seed.price > 0 && candidate.price > 0) {
    const ratio = Math.min(seed.price, candidate.price) / Math.max(seed.price, candidate.price)
    score += ratio * 10
  }

  const seedArea = dimensionArea(seed.dimensions)
  const candidateArea = dimensionArea(candidate.dimensions)
  if (seedArea && candidateArea) {
    const ratio = Math.min(seedArea, candidateArea) / Math.max(seedArea, candidateArea)
    score += ratio * 5
  }

  return score
}

/**
 * Available shop pieces only (for both shop and portfolio detail pages),
 * sorted by most matching tags.
 */
export async function getSimilarArtworks(seed: Artwork, size = 10): Promise<Artwork[]> {
  try {
    // Always pull the shop catalog then rank by shared category/medium tags.
    const { items: catalog } = await loadListingCatalog('shop')
    return catalog
      .filter((artwork) => artwork.id !== seed.id && artwork.status === 'Available')
      .map((artwork) => ({
        artwork,
        shared: sharedTagCount(seed, artwork),
        score: similarityScore(seed, artwork),
      }))
      .sort(
        (a, b) =>
          b.shared - a.shared ||
          b.score - a.score ||
          a.artwork.title.localeCompare(b.artwork.title),
      )
      .slice(0, size)
      .map(({ artwork }) => artwork)
  } catch {
    return []
  }
}

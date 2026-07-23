import { formatPrice } from '@/lib/formatPrice'
import { staticSearchEntries } from '@/lib/search/staticEntries'
import type { SearchResult, SearchResults } from '@/lib/search/types'
import type { Artwork } from '@/types/artwork'

// Client-side search over cached UI artworks plus static site pages.
const PREVIEW_LIMIT = 5

function normalize(value: string) {
  // Case-insensitive matching for titles and matchText haystacks.
  return value.trim().toLowerCase()
}

// Exact / prefix / contains scores rank title hits above weaker field matches.
function scoreField(field: string, query: string): number {
  const haystack = normalize(field)
  const needle = normalize(query)
  if (!needle || !haystack) return 0
  if (haystack === needle) return 100
  if (haystack.startsWith(needle)) return 80
  if (haystack.includes(needle)) return 60
  return 0
}

function scoreText(fields: string[], query: string): number {
  // Best score wins across all searchable fields on one result row.
  return fields.reduce((best, field) => Math.max(best, scoreField(field, query)), 0)
}

// Listing type picks shop vs portfolio href and which fields enter matchText.
function artworkToResult(artwork: Artwork): SearchResult {
  const isShop = artwork.listingType === 'shop'
  const sold = isShop && artwork.status === 'Sold'

  return {
    id: `artwork-${artwork.id}`,
    title: artwork.title,
    subtitle: artwork.category,
    href: isShop ? `/shop/${artwork.id}` : `/portfolio/${artwork.id}`,
    type: isShop ? 'Shop' : 'Portfolio',
    image: artwork.image,
    score: 0,
    medium: artwork.medium,
    category: artwork.category,
    dimensions: artwork.dimensions,
    priceLabel: isShop && artwork.price > 0 ? formatPrice(artwork.price) : undefined,
    sold,
    matchText: [
      artwork.title,
      artwork.category,
      artwork.medium,
      artwork.dimensions,
      artwork.description,
      sold ? 'sold' : '',
    ]
      .join(' ')
      .toLowerCase(),
  }
}

function staticToResult(entry: (typeof staticSearchEntries)[number]): SearchResult {
  return {
    id: entry.id,
    title: entry.title,
    subtitle: entry.subtitle,
    href: entry.href,
    type: entry.type,
    image: entry.image,
    score: 0,
    matchText: [entry.title, entry.subtitle, entry.keywords, entry.type]
      .join(' ')
      .toLowerCase(),
  }
}

function scoreResult(result: SearchResult, query: string): number {
  // Title matches weigh slightly higher than body and metadata fields.
  return Math.max(
    scoreField(result.title, query) * 1.2,
    scoreText(
      [
        result.subtitle,
        result.medium ?? '',
        result.dimensions ?? '',
        result.priceLabel ?? '',
        result.matchText,
      ],
      query,
    ),
  )
}

// Artworks plus static page entries share one list keyed by href and title.
function buildCatalog(catalog: Artwork[]): SearchResult[] {
  const artworkResults = catalog.map(artworkToResult)
  const staticResults = staticSearchEntries.map(staticToResult)

  const deduped: SearchResult[] = []
  const seen = new Set<string>()

  for (const result of [...artworkResults, ...staticResults]) {
    const key = `${result.href}:${result.title}`
    // Same href and title from static plus live catalog only appear once.
    if (seen.has(key)) continue
    seen.add(key)
    deduped.push(result)
  }

  return deduped
}

// Score then sort the full catalog and keep only the top preview rows for the dropdown.
export function searchSite(query: string, catalog: Artwork[]): SearchResults {
  const draft = query.trim()
  if (!draft) {
    // Empty query means closed dropdown with no highlighted rows.
    return { preview: [], totalCount: 0 }
  }

  const results = buildCatalog(catalog)
    .map((result) => ({ ...result, score: scoreResult(result, draft) }))
    .filter((result) => result.score > 0)
    .sort((a, b) => {
      // Available shop pieces first and sold matches still appear but last.
      const aSold = a.sold ? 1 : 0
      const bSold = b.sold ? 1 : 0
      if (aSold !== bSold) return aSold - bSold
      if (b.score !== a.score) return b.score - a.score
      return a.title.localeCompare(b.title)
    })

  return {
    preview: results.slice(0, PREVIEW_LIMIT),
    // totalCount is full match count even when preview is capped at five rows.
    totalCount: results.length,
  }
}

// Client-side score over gateway search hits plus static site pages.
// Input catalog is already mapped UiArtwork from searchArtworks (useSiteSearch).
// This is header typeahead only. Live shop and portfolio grids use catalog.ts instead.
// Score then sort API hits (plus static entries) and keep the top preview rows.
import { staticSearchEntries } from '@/lib/search/staticEntries'
import {
  artworkSearchHaystack,
  searchQueryTokens,
} from '@/lib/search/artworkSearchText'
import type { SearchResult, SearchResults } from '@/lib/search/types'
import type { UiArtwork } from '@/types/artwork'
import { formatPrice } from '@/lib/format'
import { formatCreatedDate } from '@/lib/format'
import { joinTaxonomyLabels } from '@/lib/taxonomy'

// Header dropdown only shows this many rows. totalCount still counts every scored hit.
const PREVIEW_LIMIT = 5

function normalize(value: string) {
  // Trim and lowercase before exact, prefix, and contains scoring.
  return value.trim().toLowerCase()
}

// Exact / prefix / contains scores rank title hits above weaker field matches.
function scoreField(field: string, query: string): number {
  const haystack = normalize(field)
  const needle = normalize(query)
  if (!needle || !haystack) return 0
  // Exact match wins. Prefix is next. Contains is the weakest positive score.
  if (haystack === needle) return 100
  if (haystack.startsWith(needle)) return 80
  if (haystack.includes(needle)) return 60
  return 0
}

function scoreText(fields: string[], query: string): number {
  // Best single-field score across the list becomes the field score for this query.
  return fields.reduce((best, field) => Math.max(best, scoreField(field, query)), 0)
}

function artworkToResult(artwork: UiArtwork): SearchResult {
  // UI artwork from searchArtworks becomes one typeahead row after mapArtworksToUi.
  const isShop = artwork.listingType === 'shop'
  const sold = isShop && artwork.status === 'Sold'

  return {
    id: `artwork-${artwork.id}`,
    title: artwork.title,
    subtitle: artwork.category,
    // Shop and portfolio detail routes share the same numeric id string.
    href: isShop ? `/shop/${artwork.id}` : `/portfolio/${artwork.id}`,
    type: isShop ? 'Shop' : 'Portfolio',
    // Cover URL already resolved by mapArtworkToUi.
    image: artwork.image,
    // Score fills in later during scoreResult.
    score: 0,
    medium: joinTaxonomyLabels(artwork.materials),
    category: artwork.category,
    dimensions: artwork.dimensions,
    // Shop price label feeds ranking and the typeahead meta line.
    priceLabel: isShop && artwork.price > 0 ? formatPrice(artwork.price) : undefined,
    sold,
    statusLabel: isShop ? artwork.status : undefined,
    // Portfolio rows show the long listed date instead of a price.
    listedAtLabel: !isShop ? formatCreatedDate(artwork.listedAt) : undefined,
    // Haystack comes from artworkSearchText so browse and header stay aligned.
    matchText: artworkSearchHaystack(artwork),
  }
}

function staticToResult(entry: (typeof staticSearchEntries)[number]): SearchResult {
  // Hardcoded page or commission prompt becomes a typeahead row without an API fetch.
  return {
    id: entry.id,
    title: entry.title,
    subtitle: entry.subtitle,
    href: entry.href,
    type: entry.type,
    image: entry.image,
    score: 0,
    // Title, subtitle, keywords, and type join into one lowercase matchText.
    matchText: [entry.title, entry.subtitle, entry.keywords, entry.type]
      .join(' ')
      .toLowerCase(),
  }
}

function scoreResult(result: SearchResult, query: string): number {
  const tokens = searchQueryTokens(query)
  if (tokens.length === 0) return 0
  // Every token must appear somewhere (same AND semantics as browse ?q=).
  if (!tokens.every((token) => result.matchText.includes(token))) return 0

  // Secondary fields used when the full query or a token is not a strong title hit.
  const rankFields = [
    result.subtitle,
    result.medium ?? '',
    result.dimensions ?? '',
    result.priceLabel ?? '',
    result.matchText,
  ]

  // Title matches get a slight boost over other fields.
  const titleScore = Math.max(
    scoreField(result.title, query) * 1.2,
    ...tokens.map((token) => scoreField(result.title, token) * 1.15),
  )
  const fieldScore = Math.max(
    scoreText(rankFields, query),
    ...tokens.map((token) => scoreText(rankFields, token)),
  )

  // Floor of 40 keeps weak-but-valid AND matches above the filtered-out zeros.
  return Math.max(titleScore, fieldScore, 40)
}

function buildCatalog(catalog: UiArtwork[]): SearchResult[] {
  // Live UI artworks plus static entries become the searchable universe.
  const artworkResults = catalog.map(artworkToResult)
  const staticResults = staticSearchEntries.map(staticToResult)

  const deduped: SearchResult[] = []
  const seen = new Set<string>()

  // Drop duplicate href+title pairs so explore pages do not appear twice.
  for (const result of [...artworkResults, ...staticResults]) {
    const key = `${result.href}:${result.title}`
    if (seen.has(key)) continue
    seen.add(key)
    deduped.push(result)
  }

  return deduped
}

export function searchSite(query: string, catalog: UiArtwork[]): SearchResults {
  const draft = query.trim()
  // Empty query clears the dropdown without scoring.
  if (!draft) {
    return { preview: [], totalCount: 0 }
  }

  const results = buildCatalog(catalog)
    .map((result) => ({ ...result, score: scoreResult(result, draft) }))
    // Zero score means at least one AND token missed the matchText.
    .filter((result) => result.score > 0)
    .sort((a, b) => {
      // Sold shop rows sink below available and static matches.
      const aSold = a.sold ? 1 : 0
      const bSold = b.sold ? 1 : 0
      if (aSold !== bSold) return aSold - bSold
      // Higher score sorts earlier within the same sold band.
      if (b.score !== a.score) return b.score - a.score
      // Title tie-break keeps the list stable across re-renders.
      return a.title.localeCompare(b.title)
    })

  return {
    // Header typeahead only shows the top PREVIEW_LIMIT rows.
    preview: results.slice(0, PREVIEW_LIMIT),
    // Full hit count drives the See all results link onto /shop or /portfolio with q=.
    totalCount: results.length,
  }
}

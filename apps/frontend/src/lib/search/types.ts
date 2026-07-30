// Shared shapes for header search dropdown rows and grouped results.
// SearchResult rows are built from UiArtwork (via searchSite after mapArtworksToUi)
// or from staticSearchEntries. Catalog browse does not use these types.
export type SearchResultType = 'Portfolio' | 'Shop' | 'Commission' | 'Page'

export interface SearchResult {
  // Stable key for React lists. Artwork rows use artwork-{id}.
  id: string
  title: string
  // Secondary line under the title in the typeahead row.
  subtitle: string
  // Navigation target after the user picks this row.
  href: string
  type: SearchResultType
  // Optional thumb for artwork and static explore images.
  image?: string
  // Higher score sorts earlier after sold deprioritization.
  score: number
  // Lowercase haystack built from all searchable text on this row.
  matchText: string
  medium?: string
  category?: string
  dimensions?: string
  // Formatted CAD string for shop rows with a positive price.
  priceLabel?: string
  /** Shop pieces marked sold appear last with monochrome thumbs. */
  sold?: boolean
  /** Shop availability label (Available / Sold). */
  statusLabel?: string
  /** Portfolio listed date, e.g. July 22, 2026. */
  listedAtLabel?: string
}

export interface SearchResults {
  // Top matches shown in the typeahead list.
  preview: SearchResult[]
  // All scored matches including rows not shown in preview.
  // totalCount drives the See all results link onto /shop or /portfolio with q= tokens.
  totalCount: number
}

// Shared shapes for header search dropdown rows and grouped results.
export type SearchResultType = 'Portfolio' | 'Shop' | 'Commission' | 'Page'

export interface SearchResult {
  id: string
  title: string
  subtitle: string
  href: string
  type: SearchResultType
  image?: string
  // Higher score sorts earlier after sold deprioritization.
  score: number
  // Lowercase haystack built from all searchable text on this row.
  matchText: string
  medium?: string
  category?: string
  dimensions?: string
  priceLabel?: string
  /** Shop pieces marked sold appear last with monochrome thumbs. */
  sold?: boolean
}

export interface SearchResults {
  // Top matches shown in the typeahead list.
  preview: SearchResult[]
  // All scored matches including rows not shown in preview.
  totalCount: number
}

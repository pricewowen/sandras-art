export type SearchResultType = 'Portfolio' | 'Shop' | 'Commission' | 'Page'

export interface SearchResult {
  id: string
  title: string
  subtitle: string
  href: string
  type: SearchResultType
  image?: string
  score: number
  matchText: string
  medium?: string
  category?: string
  dimensions?: string
  priceLabel?: string
}

export interface SearchResults {
  preview: SearchResult[]
  totalCount: number
}

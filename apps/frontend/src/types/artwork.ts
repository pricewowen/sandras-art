export type ArtworkCategory = 'Wall Art' | 'Tables'

export type ArtworkStatus = 'Available' | 'Sold'

export type ArtworkListing = 'portfolio' | 'shop'

export interface Artwork {
  id: string
  title: string
  category: ArtworkCategory
  dimensions: string
  medium: string
  price: number
  status: ArtworkStatus
  image: string
  images: string[]
  listingType: ArtworkListing
  description: string
  listedAt: string
}

export type PortfolioFilter = 'All' | ArtworkCategory

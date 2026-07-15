export type ArtworkCategory = 'Wall Art' | 'Tables'

export type ArtworkStatus = 'Available' | 'Sold'

export type ArtworkListing = 'portfolio' | 'shop'

export type ArtworkShape = 'rectangle' | 'circle'

export type ArtworkDimUnit = 'in' | 'cm' | 'ft'

export interface Artwork {
  id: string
  title: string
  category: ArtworkCategory
  dimensions: string
  shape?: ArtworkShape | null
  width?: string | null
  height?: string | null
  diameter?: string | null
  dimUnit?: ArtworkDimUnit | null
  medium: string
  price: number
  status: ArtworkStatus
  image: string
  images: string[]
  listingType: ArtworkListing
  description: string
  listedAt: string
}
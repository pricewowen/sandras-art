export interface ArtworkImage {
  id: number
  imageUrl: string
  /** Lower values appear first; 0 is the catalog cover. */
  sortOrder?: number
}

export type ArtworkListing = 'portfolio' | 'shop'

export type ShopStatus = 'available' | 'sold'

export type ArtworkShape = 'rectangle' | 'circle'

export type ArtworkDimUnit = 'in' | 'cm' | 'ft'

export interface Artwork {
  id: number
  title: string
  category: 'wall-art' | 'table' | 'commissions'
  description?: string
  dimensions?: string
  shape?: ArtworkShape | null
  width?: string | null
  height?: string | null
  diameter?: string | null
  dimUnit?: ArtworkDimUnit | string | null
  price: number
  medium: string
  style?: string | null
  status?: string | null
  listingType?: ArtworkListing
  shopStatus?: ShopStatus | null
  dateCreated?: string
  dateUpdated?: string
  images?: ArtworkImage[]
}

export interface PagedResponse<T> {
  items: T[]
  page: number
  size: number
  totalItems: number
  totalPages: number
}

export interface Commission {
  id: number
  firstName: string
  lastName: string
  email: string
  phone?: string
  city?: string
  pieceType: string
  dimensions?: string
  colorPreferences?: string
  stylePreferences?: string
  timeline: string
  budgetRange?: string
  description: string
  status: string
  dateCreated?: string
  dateUpdated?: string
}

/** Shop purchase of a catalog piece (order-service). */
export interface ShopOrder {
  id: number
  firstName: string
  lastName: string
  email: string
  phone?: string
  city?: string
  shippingAddress?: string
  artworkId: number
  artworkTitle: string
  totalAmount: number
  status: string
  dateCreated?: string
  dateUpdated?: string
}

export interface CommissionRequest {
  firstName: string
  lastName: string
  email: string
  phone?: string
  city: string
  pieceType: string
  dimensions?: string
  colorPreferences?: string
  stylePreferences?: string
  timeline: string
  budgetRange?: string
  description: string
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

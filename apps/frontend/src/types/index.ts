export interface ArtworkImage {
  id: number
  imageUrl: string
  /** Lower values appear first. 0 is the catalog cover. */
  sortOrder?: number
}

export type ArtworkListing = 'portfolio' | 'shop'

export type ShopStatus = 'available' | 'sold'

export type ArtworkShape = 'rectangle' | 'circle'

export type ArtworkDimUnit = 'in' | 'cm' | 'ft'

// This Artwork shape is what the gateway returns. UI cards use the mapped model in types/artwork.ts.
/** API artwork payload from artwork-service (numeric id, raw blob URLs). */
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

export interface CommissionImage {
  id: number
  commissionId: number
  imageUrl: string
  originalFilename?: string | null
  sortOrder?: number
  dateCreated?: string
}

export interface Commission {
  id: number
  firstName: string
  lastName: string
  email: string
  phone?: string
  city?: string
  province?: string | null
  fulfillmentMethod?: string | null
  addressLine1?: string | null
  addressLine2?: string | null
  fulfillmentNotes?: string | null
  pieceType: string
  dimensions?: string
  shape?: string | null
  width?: string | null
  height?: string | null
  diameter?: string | null
  dimUnit?: string | null
  colorPreferences?: string
  stylePreferences?: string
  timeline: string
  budgetRange?: string
  description: string
  status: string
  adminReply?: string | null
  dateCreated?: string
  dateUpdated?: string
  /** Present only on create response — required for reference image upload. */
  uploadToken?: string
  images?: CommissionImage[]
}

/** Shop purchase of a catalog piece (order-service). */
export interface ShopOrder {
  id: number
  firstName: string
  lastName: string
  email: string
  phone?: string
  city?: string
  postalCode?: string | null
  shippingAddress?: string
  fulfillmentMethod?: string | null
  addressLine1?: string | null
  addressLine2?: string | null
  fulfillmentNotes?: string | null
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
  fulfillmentMethod: 'pickup' | 'dropoff'
  addressLine1?: string
  addressLine2?: string
  fulfillmentNotes?: string
  pieceType: string
  shape?: string
  width?: string
  height?: string
  diameter?: string
  dimUnit?: string
  dimensions?: string
  colorPreferences?: string
  stylePreferences?: string
  timeline: string
  budgetRange: string
  description: string
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

export interface Admin {
  id: number
  firstName: string
  lastName: string
  email: string
  phone: string
  role: 'ADMIN' | 'SUPER_ADMIN'
  enabled: boolean
  createdAt?: string
  updatedAt?: string
}

export interface CreateAdminRequest {
  firstName: string
  lastName: string
  email: string
  password: string
  phone: string
  role?: 'ADMIN' | 'SUPER_ADMIN'
}

export interface UpdateAdminRequest {
  enabled?: boolean
  password?: string
}

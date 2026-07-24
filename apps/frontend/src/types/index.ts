// API DTO types from gateway JSON. UI-facing Artwork lives in types/artwork.ts.
export interface ArtworkImage {
  id: number
  // Raw blob URL from artwork-service. UI mappers may rewrite this for display or download.
  imageUrl: string
  /** Lower values appear first. 0 is the catalog cover. */
  sortOrder?: number
}

// Shared query enums. Same strings are sent on the gateway query string from api.ts.
export type ArtworkListing = 'portfolio' | 'shop'

export type ShopStatus = 'available' | 'sold'

export type ArtworkShape = 'rectangle' | 'circle'

export type ArtworkDimUnit = 'in' | 'cm' | 'ft'

// This Artwork shape is what the gateway returns. UI cards use the mapped model in types/artwork.ts.
/** API artwork payload from artwork-service (numeric id, raw blob URLs). */
export interface Artwork {
  id: number
  title: string
  // Slug category from artwork-service. UI maps wall-art to Wall Art for labels.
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
  // Nested image rows. sortOrder 0 becomes the cover in mapArtworkToUi.
  images?: ArtworkImage[]
}

// Standard paginated envelope from gateway list endpoints.
export interface PagedResponse<T> {
  items: T[]
  page: number
  size: number
  totalItems: number
  totalPages: number
}

interface CommissionImage {
  id: number
  commissionId: number
  // Reference uploads use a separate blob container without a watermark.
  imageUrl: string
  originalFilename?: string | null
  sortOrder?: number
  dateCreated?: string
}

export interface Commission {
  id: number
  // Sandra request number (SR…). Used in account URLs and labels.
  publicCode?: string
  // Customer contact fields from the commission form POST body.
  firstName: string
  lastName: string
  email: string
  phone?: string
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
  // Exact CAD offer from admin. Customer pays this full amount to start.
  offerAmount?: number | null
  offerSentAt?: string | null
  paidAt?: string | null
  dateCreated?: string
  dateUpdated?: string
  /** Present only on create response. Required for reference image upload. */
  uploadToken?: string
  images?: CommissionImage[]
}

/** Shop purchase of a catalog piece (order-service). */
export interface ShopOrder {
  id: number
  // Sandra order number (SO…). Used in account URLs and labels.
  publicCode?: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  fulfillmentMethod?: string | null
  addressLine1?: string | null
  addressLine2?: string | null
  fulfillmentNotes?: string | null
  artworkId: number
  // Title snapshot at purchase time. Still shown if the artwork is later soft-deleted.
  artworkTitle: string
  totalAmount: number
  status: string
  // Set when payment is recorded. Null means unpaid.
  paidAt?: string | null
  dateCreated?: string
  dateUpdated?: string
}

export interface CommissionRequest {
  firstName: string
  lastName: string
  email: string
  phone?: string
  // Sent as JSON on POST /commissions. Matches the gateway create body shape.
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

// Wrapper on every gateway JSON body. api.ts unwraps data after softFetch.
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

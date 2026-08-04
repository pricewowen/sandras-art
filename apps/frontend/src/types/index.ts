// API DTO types from gateway JSON. UI-facing Artwork lives in types/artwork.ts.
// lib/api modules read these shapes after softFetch to gateway :8082 (or the same-origin BFF /api/v1).
export interface ArtworkImage {
  id: number
  // Raw blob URL from artwork-service. UI mappers may rewrite this for display or download.
  imageUrl: string
  // Lower values appear first. 0 becomes the catalog cover in mapArtworkToUi.
  sortOrder?: number
}

// Shared query enums. Same strings go on the gateway query string from lib/api/artworks.ts.
export type ArtworkListing = 'portfolio' | 'shop'

// Shop availability filter. Goes on shopStatus query params to artwork-service.
export type ShopStatus = 'available' | 'sold'

// Shape of the piece for dimension fields on create and edit forms.
export type ArtworkShape = 'rectangle' | 'circle'

// Unit for width, height, and diameter when the form posts to artwork-service.
export type ArtworkDimUnit = 'in' | 'cm' | 'ft'

// This Artwork shape is what the gateway returns. UI cards use the mapped model in types/artwork.ts.
// API artwork payload from artwork-service (numeric id, raw blob URLs).
export interface ApiArtwork {
  id: number
  title: string
  // Slug or Title Case category from artwork-service. UI maps wall-art to Wall Art for labels.
  category: string
  description?: string
  // Legacy combined size string. Prefer width, height, diameter, and dimUnit when present.
  dimensions?: string
  shape?: ArtworkShape | null
  width?: string | null
  height?: string | null
  diameter?: string | null
  dimUnit?: ArtworkDimUnit | string | null
  // CAD amount from artwork-service. Shop checkout sends this to Stripe later.
  price: number
  // Material tags (1 to 3). Replaces legacy freeform medium string.
  materials: string[]
  // Style tags (1 to 3 on write). Replaces legacy freeform style string.
  styles?: string[] | null
  status?: string | null
  // portfolio shows in the gallery. shop enables purchase when shopStatus is available.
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
  // Zero-based page index matching Spring paging on the services.
  page: number
  size: number
  totalItems: number
  totalPages: number
}

// Reference image row from commission-service. Stored in the references blob container.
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
  // pickup or dropoff from the form. Dropoff needs address lines below.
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
  // Workflow status string from commission-service. Admin desk filters on this.
  status: string
  adminReply?: string | null
  // Exact CAD offer from admin. Customer pays this full amount to start.
  offerAmount?: number | null
  offerSentAt?: string | null
  // Set after Stripe or stub payment succeeds.
  paidAt?: string | null
  dateCreated?: string
  dateUpdated?: string
  // Staff claim snapshot. Null until an admin offers or declines.
  assignedAdminEmail?: string | null
  assignedAdminFirstName?: string | null
  assignedAdminLastName?: string | null
  assignedAt?: string | null
  // Present only on create response. Required for the follow-up reference image upload hop.
  uploadToken?: string
  images?: CommissionImage[]
}

// Shop purchase of a catalog piece (order-service). Created after Stripe webhook, not by the form POST.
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
  // Links back to the catalog piece in artwork-service.
  artworkId: number
  // Title snapshot at purchase time. Still shown if the artwork is later soft-deleted.
  artworkTitle: string
  // CAD total charged through Stripe checkout.
  totalAmount: number
  status: string
  // Set when payment is recorded. Null means unpaid.
  paidAt?: string | null
  dateCreated?: string
  dateUpdated?: string
  // Staff claim snapshot. Null until first admin status update.
  assignedAdminEmail?: string | null
  assignedAdminFirstName?: string | null
  assignedAdminLastName?: string | null
  assignedAt?: string | null
}

// Body shape for the public commission form before submitCommission posts it.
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

// Wrapper on every gateway JSON body. lib/api callers unwrap data after softFetch.
export interface ApiResponse<T> {
  success: boolean
  data: T
  // Human-readable error or success text. Forms show this when present.
  message?: string
}

// Staff account row from auth-service admin endpoints.
export interface Admin {
  id: number
  firstName: string
  lastName: string
  email: string
  phone: string
  // ADMIN may claim desk rows. SUPER_ADMIN may also clear any claim.
  role: 'ADMIN' | 'SUPER_ADMIN'
  // false disables login without deleting the account.
  enabled: boolean
  createdAt?: string
  updatedAt?: string
}

// Customer row from auth-service admin customer endpoints.
export interface AdminCustomer {
  id: number
  firstName: string
  lastName: string
  email: string
  phone?: string | null
  // Saved drop-off address reused by checkout fulfillment when present.
  addressLine1?: string | null
  addressLine2?: string | null
  // false disables login without deleting the account.
  enabled: boolean
  // Drives the verified chip on the users desk filter sidebar.
  emailVerified: boolean
  createdAt?: string
  updatedAt?: string
}

// Create-admin form payload. Goes to POST /admin/users via lib/api/adminUsers.ts then auth-service.
export interface CreateAdminRequest {
  firstName: string
  lastName: string
  email: string
  password: string
  phone: string
  role?: 'ADMIN' | 'SUPER_ADMIN'
}

// Partial update for enable flags, profile fields, or password resets on an admin.
export interface UpdateAdminRequest {
  enabled?: boolean
  firstName?: string
  lastName?: string
  phone?: string
  password?: string
}

// Partial update for customer desk edits.
export interface UpdateAdminCustomerRequest {
  enabled?: boolean
  // Login needs enabled + verified. Null/omitted leaves the stored flag unchanged.
  emailVerified?: boolean
  firstName?: string
  lastName?: string
  phone?: string
  addressLine1?: string
  addressLine2?: string
}

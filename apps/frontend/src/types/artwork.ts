/**
 * UI-facing artwork model (string id, display category/status, resolved image URLs).
 * Shared unions live in @/types. Import or re-export from there. Do not redeclare.
 * Map from API with mapArtworkToUi in lib/mappers/artwork.ts.
 */
import type {
  ArtworkDimUnit,
  ArtworkListing,
  ArtworkShape,
} from '@/types'

export type { ArtworkDimUnit, ArtworkListing, ArtworkShape }

// Display labels for filters and cards. API DTO uses slug values like wall-art instead.
export type ArtworkCategory = 'Wall Art' | 'Tables'

// Shop badge copy. API shopStatus uses lowercase available and sold.
export type ArtworkStatus = 'Available' | 'Sold'

export interface Artwork {
  // String id for React keys and routes. API returns a numeric id before mapping.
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
  // Primary cover URL after mapper resolves blob paths and sort order.
  image: string
  // Full gallery list for detail views and carousels.
  images: string[]
  listingType: ArtworkListing
  description: string
  // Human-readable listed date for cards. API sends dateCreated on the DTO.
  listedAt: string
}

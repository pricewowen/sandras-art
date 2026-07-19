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

export type ArtworkCategory = 'Wall Art' | 'Tables'

export type ArtworkStatus = 'Available' | 'Sold'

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

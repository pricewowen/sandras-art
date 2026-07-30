/**
 * UI-facing artwork model (string id, display category/status, resolved image URLs).
 * Shared unions live in @/types. Import or re-export from there. Do not redeclare.
 * Map from API with mapArtworkToUi in lib/mappers/artwork.ts after getArtworks or getArtworkById.
 */
import type {
  ArtworkDimUnit,
  ArtworkListing,
  ArtworkShape,
} from '@/types'

// Display labels for filters and cards. API DTO uses slug values like wall-art instead.
export type ArtworkCategory = 'Wall Art' | 'Tables' | 'Other'

// Shop badge copy. API shopStatus uses lowercase available and sold.
export type ArtworkStatus = 'Available' | 'Sold'

// UI catalog model after mapArtworkToUi (string id, display labels, resolved URLs).
// Browse pages, cards, and checkout read this shape, not the raw ApiArtwork DTO.
export interface UiArtwork {
  // String id for React keys and routes. API returns a numeric id before mapping.
  id: string
  // Display title after mapArtworkToUi. Usually still includes wrapping quotes from the DB.
  title: string
  // Display category after wall-art becomes Wall Art in the mapper.
  category: ArtworkCategory
  // Formatted size string for cards. Built from width, height, diameter, and dimUnit when needed.
  dimensions: string
  // Passed through from the API when structured dimensions exist.
  shape?: ArtworkShape | null
  // Structured size parts used by browse size filters and related-rail scoring.
  width?: string | null
  height?: string | null
  diameter?: string | null
  dimUnit?: ArtworkDimUnit | null
  // Materials string used by browse medium chips and related-rail tagging.
  medium: string
  // CAD price shown on shop cards and passed into checkout.
  price: number
  // Available or Sold badge for the shop UI.
  status: ArtworkStatus
  // Primary cover URL after mapper resolves blob paths and sort order.
  image: string
  // Full gallery list for detail views and carousels.
  images: string[]
  // portfolio or shop. Controls which browse page shows the piece.
  listingType: ArtworkListing
  // Optional freeform aesthetic label (Abstract, Contemporary, and similar).
  style: string
  // Long description shown on detail pages and included in header search haystacks.
  description: string
  // YYYY-MM-DD listed date for portfolio cards and from/to filters. API sends dateCreated.
  listedAt: string
}

import type { Artwork as ApiArtwork } from '@/types'
import type { Artwork as UiArtwork, ArtworkCategory, ArtworkStatus } from '@/types/artwork'

const PORTFOLIO_PLACEHOLDER = '/images/portfolio/boreal-wall-panel.png'
const SHOP_PLACEHOLDER = '/images/shop/amber-grove-panel.png'

function mapCategory(category: ApiArtwork['category']): ArtworkCategory {
  if (category === 'table') return 'Tables'
  return 'Wall Art'
}

function mapListedAt(dateCreated?: string): string {
  if (!dateCreated) return ''
  return dateCreated.slice(0, 10)
}

function mapStatus(api: ApiArtwork): ArtworkStatus {
  if (api.shopStatus === 'sold') return 'Sold'
  return 'Available'
}

function placeholderFor(api: ApiArtwork): string {
  return api.listingType === 'shop' ? SHOP_PLACEHOLDER : PORTFOLIO_PLACEHOLDER
}

export function mapArtworkToUi(api: ApiArtwork): UiArtwork {
  return {
    id: String(api.id),
    title: api.title,
    category: mapCategory(api.category),
    dimensions: api.dimensions ?? '',
    medium: api.medium,
    price: api.price,
    status: mapStatus(api),
    image: api.images?.[0]?.imageUrl ?? placeholderFor(api),
    description: api.description ?? '',
    listedAt: mapListedAt(api.dateCreated),
  }
}

export function mapArtworksToUi(items: ApiArtwork[]): UiArtwork[] {
  return items.map(mapArtworkToUi)
}

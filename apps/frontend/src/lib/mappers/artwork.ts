import type { Artwork as ApiArtwork } from '@/types'
import type { Artwork as UiArtwork, ArtworkCategory, ArtworkStatus } from '@/types/artwork'

const PORTFOLIO_PLACEHOLDER =
  'https://sandraartdevstorage.blob.core.windows.net/artworks/portfolio.png'
const SHOP_PLACEHOLDER = 'https://sandraartdevstorage.blob.core.windows.net/artworks/shop.png'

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

function resolveImageUrl(url: string | undefined | null): string | null {
  if (!url) return null
  const trimmed = url.trim()
  if (!trimmed) return null
  // Prefer local public paths; keep absolute https URLs as-is
  if (trimmed.startsWith('/') || trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed
  }
  return `/${trimmed.replace(/^\/+/, '')}`
}

export function mapArtworkToUi(api: ApiArtwork): UiArtwork {
  const placeholder = placeholderFor(api)
  const imageUrls =
    api.images
      ?.map((img) => resolveImageUrl(img.imageUrl))
      .filter((url): url is string => Boolean(url)) ?? []

  return {
    id: String(api.id),
    title: api.title,
    category: mapCategory(api.category),
    dimensions: api.dimensions ?? '',
    medium: api.medium,
    price: api.price,
    status: mapStatus(api),
    image: imageUrls[0] ?? placeholder,
    images: imageUrls.length > 0 ? imageUrls : [placeholder],
    listingType: api.listingType ?? 'portfolio',
    description: api.description ?? '',
    listedAt: mapListedAt(api.dateCreated),
  }
}

export function mapArtworksToUi(items: ApiArtwork[]): UiArtwork[] {
  return items.map(mapArtworkToUi)
}

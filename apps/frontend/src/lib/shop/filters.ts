import type { Artwork, ArtworkCategory } from '@/types/artwork'

export type ShopTagType = 'category' | 'medium' | 'price'

export interface ShopTag {
  id: string
  type: ShopTagType
  label: string
  value: string
}

export interface SuggestedTag {
  type: ShopTagType
  label: string
  value: string
}

export const suggestedShopTags: SuggestedTag[] = [
  { type: 'category', label: 'Wall Art', value: 'Wall Art' },
  { type: 'category', label: 'Tables', value: 'Tables' },
  { type: 'medium', label: 'Walnut', value: 'walnut' },
  { type: 'medium', label: 'Birch', value: 'birch' },
  { type: 'medium', label: 'Epoxy', value: 'epoxy' },
  { type: 'medium', label: 'Mixed wood', value: 'mixed' },
  { type: 'price', label: 'Under $300', value: 'under-300' },
  { type: 'price', label: '$300 to $600', value: '300-600' },
  { type: 'price', label: 'Over $600', value: 'over-600' },
]

export function createShopTag(type: ShopTagType, label: string, value: string): ShopTag {
  return { id: `${type}-${value}`, type, label, value }
}

function matchesPrice(price: number, range: string): boolean {
  if (range === 'under-300') return price < 300
  if (range === '300-600') return price >= 300 && price <= 600
  if (range === 'over-600') return price > 600
  return true
}

function matchesMedium(medium: string, value: string): boolean {
  return medium.toLowerCase().includes(value.toLowerCase())
}

function matchesSearch(artwork: Artwork, query: string): boolean {
  const haystack = [artwork.title, artwork.medium, artwork.description, artwork.dimensions]
    .join(' ')
    .toLowerCase()
  return haystack.includes(query.toLowerCase())
}

export function filterShopArtworks(
  artworks: Artwork[],
  search: string,
  activeTags: ShopTag[],
): Artwork[] {
  const trimmedSearch = search.trim()
  const categories = activeTags
    .filter((tag) => tag.type === 'category')
    .map((tag) => tag.value as ArtworkCategory)
  const mediums = activeTags.filter((tag) => tag.type === 'medium').map((tag) => tag.value)
  const prices = activeTags.filter((tag) => tag.type === 'price').map((tag) => tag.value)

  return artworks.filter((artwork) => {
    if (trimmedSearch && !matchesSearch(artwork, trimmedSearch)) return false

    if (categories.length > 0 && !categories.includes(artwork.category)) return false

    if (mediums.length > 0 && !mediums.some((value) => matchesMedium(artwork.medium, value))) {
      return false
    }

    if (prices.length > 0 && !prices.some((range) => matchesPrice(artwork.price, range))) {
      return false
    }

    return true
  })
}

export function isTagActive(activeTags: ShopTag[], type: ShopTagType, value: string): boolean {
  return activeTags.some((tag) => tag.type === type && tag.value === value)
}

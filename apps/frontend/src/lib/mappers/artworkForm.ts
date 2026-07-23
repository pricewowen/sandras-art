// API artwork ↔ admin edit form and multipart upload builder.
import type { ArtworkFormValues, ArtworkCategoryValue } from '@/lib/validation/artwork'
import { emptyArtworkForm } from '@/lib/validation/artwork'
import { todayDateInputValue } from '@/lib/formatCreatedDate'
import { wrapArtworkTitleQuotes } from '@/lib/formatArtworkTitle'
import { sortArtworkImages } from '@/lib/mappers/artwork'
import type {
  Artwork,
  ArtworkDimUnit,
  ArtworkListing,
  ArtworkShape,
  ShopStatus,
} from '@/types'

/** Split stored W x H text when structured width/height columns are empty. */
function parseDimensions(dimensions?: string | null): {
  width: string
  height: string
  diameter: string
  dimUnit: ArtworkDimUnit
  shape: ArtworkShape | ''
} {
  if (!dimensions?.trim()) {
    return { width: '', height: '', diameter: '', dimUnit: 'in', shape: '' }
  }
  const raw = dimensions.trim()
  const lower = raw.toLowerCase()
  // Guess unit from free text when structured dimUnit is missing on old rows.
  let dimUnit: ArtworkDimUnit = 'in'
  if (/\bcm\b/.test(lower) || /centimet/.test(lower)) dimUnit = 'cm'
  else if (/\bft\b/.test(lower) || /\bfeet\b/.test(lower) || /\bfoot\b/.test(lower)) dimUnit = 'ft'

  if (/[ø⌀]|diameter/i.test(raw) || !/[x×]/i.test(raw)) {
    // One number with a diameter marker becomes a circle. Otherwise try width x height.
    const nums = raw.match(/[\d.]+/g)
    if (nums?.length === 1) {
      return { width: '', height: '', diameter: nums[0], dimUnit, shape: 'circle' }
    }
  }

  const parts = raw.split(/\s*[x×]\s*/i)
  if (parts.length >= 2) {
    const width = parts[0].replace(/[^\d.]/g, '').trim()
    const height = parts[1].replace(/[^\d.]/g, '').trim()
    return { width, height, diameter: '', dimUnit, shape: 'rectangle' }
  }

  const single = raw.match(/[\d.]+/)
  return {
    width: single?.[0] ?? '',
    height: '',
    diameter: '',
    dimUnit,
    shape: single ? 'rectangle' : '',
  }
}

function mapCategoryToType(category: Artwork['category']): ArtworkCategoryValue | '' {
  // wall-art and table API values map to form select options.
  if (category === 'table') return 'table'
  if (category === 'wall-art') return 'wall-art'
  return ''
}

function formatPriceForInput(price: number): string {
  // Two decimal places for number inputs regardless of API float noise.
  if (!Number.isFinite(price)) return ''
  return (Math.round(price * 100) / 100).toFixed(2)
}

function resolveDimUnit(value?: string | null): ArtworkDimUnit {
  if (value === 'cm' || value === 'ft' || value === 'in') return value
  return 'in'
}

function resolveShape(value?: string | null): ArtworkShape | '' {
  if (value === 'circle' || value === 'rectangle') return value
  return ''
}

/** Map an API artwork into edit-form field defaults. */
export function mapArtworkToFormValues(
  artwork: Artwork,
  listingOverride?: ArtworkListing,
): ArtworkFormValues {
  const listing =
    listingOverride ??
    (artwork.listingType === 'shop' || artwork.listingType === 'portfolio'
      ? artwork.listingType
      : 'portfolio')
  // Prefer structured columns then fall back to parsing the free-text dimensions string.
  const parsed = parseDimensions(artwork.dimensions)
  const base = emptyArtworkForm(listing)

  // Infer shape from columns, diameter, or parsed legacy dimensions text.
  const shape =
    resolveShape(artwork.shape) ||
    (artwork.diameter ? 'circle' : '') ||
    (artwork.width || artwork.height ? 'rectangle' : '') ||
    parsed.shape ||
    'rectangle'

  return {
    ...base,
    title: wrapArtworkTitleQuotes(artwork.title ?? ''),
    type: mapCategoryToType(artwork.category),
    shape,
    width:
      shape === 'rectangle'
        ? artwork.width?.trim() || parsed.width
        : '',
    height:
      shape === 'rectangle'
        ? artwork.height?.trim() || parsed.height
        : '',
    diameter:
      shape === 'circle'
        ? artwork.diameter?.trim() || parsed.diameter
        : '',
    dimUnit: resolveDimUnit(artwork.dimUnit) || parsed.dimUnit || 'in',
    style: artwork.style?.trim() ?? '',
    medium: artwork.medium ?? '',
    description: artwork.description ?? '',
    price: formatPriceForInput(artwork.price ?? 0),
    listingType: listing,
    shopStatus:
      listing === 'shop'
        ? ((artwork.shopStatus === 'sold' || artwork.shopStatus === 'available'
            ? artwork.shopStatus
            : 'available') as ShopStatus)
        : '',
    status: artwork.status?.trim() || 'Available',
    listedAt: artwork.dateCreated?.slice(0, 10) || todayDateInputValue(),
  }
}

/** Build multipart FormData for POST/PUT. Field names match ArtworkCreateRequest. */
export function buildArtworkFormData(
  values: ArtworkFormValues,
  images: File[],
  options?: {
    keepImageUrls?: string[]
    imageSequence?: Array<'existing' | 'new'>
    replaceImages?: boolean
  },
): FormData {
  const formData = new FormData()

  // Scalar fields mirror API request property names for create and update.
  formData.append('title', values.title.trim())
  if (values.type) formData.append('type', values.type)
  formData.append('shape', values.shape)
  formData.append('dimUnit', values.dimUnit)
  if (values.shape === 'rectangle') {
    formData.append('width', values.width.trim())
    formData.append('height', values.height.trim())
  }
  if (values.shape === 'circle') {
    formData.append('diameter', values.diameter.trim())
  }
  if (values.style.trim()) formData.append('style', values.style.trim())
  formData.append('medium', values.medium.trim())
  if (values.description.trim()) {
    formData.append('description', values.description.trim())
  }
  formData.append('price', values.price.trim())
  formData.append('listingType', values.listingType)
  if (values.listedAt.trim()) {
    // dateCreated on API is the portfolio listed date from the form.
    formData.append('dateCreated', values.listedAt.trim())
  }
  // Shop status also drives the display status string the service stores.
  if (values.listingType === 'shop' && values.shopStatus) {
    formData.append('shopStatus', values.shopStatus)
    formData.append(
      'status',
      values.shopStatus === 'sold' ? 'Sold' : 'Available',
    )
  } else if (values.status.trim()) {
    formData.append('status', values.status.trim())
  }

  // Tell the service which existing blob URLs to keep and where new files slot in.
  if (options?.replaceImages) {
    formData.append('replaceImages', 'true')
    for (const url of options.keepImageUrls ?? []) {
      formData.append('keepImageUrls', url)
    }
    for (const kind of options.imageSequence ?? []) {
      formData.append('imageSequence', kind)
    }
  }

  for (const file of images) {
    formData.append('images', file)
  }

  return formData
}

export function resolveExistingImageUrls(artwork: Artwork | null | undefined): string[] {
  // Same sort order as catalog cards for the admin image reorder UI.
  if (!artwork?.images?.length) return []
  return sortArtworkImages(artwork.images)
    .map((img) => img.imageUrl?.trim())
    .filter((url): url is string => Boolean(url))
}

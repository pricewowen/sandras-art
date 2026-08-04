// API artwork maps to the admin edit form and multipart upload builder.
// Load path: getArtworkById (BFF then gateway then artwork-service) then mapArtworkToFormValues.
// Save path: validateArtworkForm then buildArtworkFormData then POST/PUT via BFF then gateway.
import type { ArtworkFormValues } from '@/lib/validation/artwork'
import { emptyArtworkForm } from '@/lib/validation/artwork'
import { todayDateInputValue } from '@/lib/format'
import { wrapArtworkTitleQuotes } from '@/lib/format'
import { sortArtworkImages } from '@/lib/mappers/artwork'
import {
  TAXONOMY_MAX_MATERIALS,
  TAXONOMY_MAX_STYLES,
  coerceTaxonomyArray,
  normalizeTaxonomyList,
} from '@/lib/taxonomy'
import type {
  ApiArtwork,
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
  // Empty free-text dimensions leave every form size field blank.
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

  // Split on x or × then strip non-digits so "24 in x 36 in" becomes form width/height.
  const parts = raw.split(/\s*[x×]\s*/i)
  if (parts.length >= 2) {
    const width = parts[0].replace(/[^\d.]/g, '').trim()
    const height = parts[1].replace(/[^\d.]/g, '').trim()
    return { width, height, diameter: '', dimUnit, shape: 'rectangle' }
  }

  // Single leftover number becomes width only and still counts as rectangle for the form.
  const single = raw.match(/[\d.]+/)
  return {
    width: single?.[0] ?? '',
    height: '',
    diameter: '',
    dimUnit,
    shape: single ? 'rectangle' : '',
  }
}

// Translate API fields into UI-friendly values.
function mapCategoryToType(category: string | null | undefined): string {
  if (!category?.trim()) return ''
  // Keep wall-art / table slugs as-is. Legacy Title Case categories pass through for edit display.
  const folded = category.trim().toLowerCase()
  if (folded === 'table') return 'table'
  if (folded === 'wall-art') return 'wall-art'
  return category.trim()
}

// Display helper. Does not change stored API values.
function formatPriceForInput(price: number): string {
  // Two decimal places for CadPriceInput regardless of API float noise.
  if (!Number.isFinite(price)) return ''
  return (Math.round(price * 100) / 100).toFixed(2)
}

function resolveDimUnit(value?: string | null): ArtworkDimUnit {
  // Only cm, ft, or in are valid. Anything else falls back to inches.
  if (value === 'cm' || value === 'ft' || value === 'in') return value
  return 'in'
}

function resolveShape(value?: string | null): ArtworkShape | '' {
  // Only circle or rectangle are valid. Unknown shape stays blank for later inference.
  if (value === 'circle' || value === 'rectangle') return value
  return ''
}

/** Map an API artwork into edit-form field defaults (API DTO then form values). */
export function mapArtworkToFormValues(
  artwork: ApiArtwork,
  listingOverride?: ArtworkListing,
): ArtworkFormValues {
  // Admin can force listing type. Otherwise use API listingType or portfolio default.
  const listing =
    listingOverride ??
    (artwork.listingType === 'shop' || artwork.listingType === 'portfolio'
      ? artwork.listingType
      : 'portfolio')
  // Prefer structured columns then fall back to parsing the free-text dimensions string.
  const parsed = parseDimensions(artwork.dimensions)
  // Empty form defaults for this listing, then overwrite with mapped API values below.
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
    // Display quotes around title for the admin title input.
    title: wrapArtworkTitleQuotes(artwork.title ?? ''),
    // API category becomes the form type select value.
    type: mapCategoryToType(artwork.category),
    shape,
    // Rectangle form shows width/height from columns or parsed legacy text.
    width:
      shape === 'rectangle'
        ? artwork.width?.trim() || parsed.width
        : '',
    height:
      shape === 'rectangle'
        ? artwork.height?.trim() || parsed.height
        : '',
    // Circle form shows diameter only and clears width/height.
    diameter:
      shape === 'circle'
        ? artwork.diameter?.trim() || parsed.diameter
        : '',
    // Structured unit wins, then parsed unit, then inches.
    dimUnit: resolveDimUnit(artwork.dimUnit) || parsed.dimUnit || 'in',
    styles: coerceTaxonomyArray(artwork.styles, TAXONOMY_MAX_STYLES),
    materials: coerceTaxonomyArray(artwork.materials, TAXONOMY_MAX_MATERIALS),
    description: artwork.description ?? '',
    // API number becomes a fixed two-decimal string for CadPriceInput.
    price: formatPriceForInput(artwork.price ?? 0),
    listingType: listing,
    // Shop listings keep sold/available. Portfolio clears shopStatus.
    shopStatus:
      listing === 'shop'
        ? ((artwork.shopStatus === 'sold' || artwork.shopStatus === 'available'
            ? artwork.shopStatus
            : 'available') as ShopStatus)
        : '',
    // Display status string used when listing is not shop-driven.
    status: artwork.status?.trim() || 'Available',
    // dateCreated YYYY-MM-DD slice becomes the listedAt date input, or today if missing.
    listedAt: artwork.dateCreated?.slice(0, 10) || todayDateInputValue(),
  }
}

/**
 * Build multipart FormData for POST/PUT after validateArtworkForm passes.
 * Field names match ArtworkCreateRequest on artwork-service.
 */
export function buildArtworkFormData(
  values: ArtworkFormValues,
  images: File[],
  options?: {
    keepImageUrls?: string[]
    imageSequence?: Array<'existing' | 'new'>
    replaceImages?: boolean
  },
): FormData {
  // Validated form values become multipart fields for the API route then gateway then artwork-service.
  const formData = new FormData()

  // Scalar fields mirror API request property names for create and update.
  formData.append('title', values.title.trim())
  if (values.type) formData.append('type', values.type)
  formData.append('shape', values.shape)
  formData.append('dimUnit', values.dimUnit)
  // Rectangle sends width and height. Circle omits those keys.
  if (values.shape === 'rectangle') {
    formData.append('width', values.width.trim())
    formData.append('height', values.height.trim())
  }
  // Circle sends diameter only.
  if (values.shape === 'circle') {
    formData.append('diameter', values.diameter.trim())
  }
  for (const material of normalizeTaxonomyList(values.materials, TAXONOMY_MAX_MATERIALS)) {
    formData.append('materials', material)
  }
  for (const style of normalizeTaxonomyList(values.styles, TAXONOMY_MAX_STYLES)) {
    formData.append('styles', style)
  }
  formData.append('description', values.description.trim())
  // Price stays a string so the service can parse currency the same way as create.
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

  // Binary files append under images. The service stores them and returns blob URLs.
  for (const file of images) {
    formData.append('images', file)
  }

  return formData
}

export function resolveExistingImageUrls(artwork: ApiArtwork | null | undefined): string[] {
  // Same sort order as catalog cards for the admin image reorder UI.
  if (!artwork?.images?.length) return []
  return sortArtworkImages(artwork.images)
    .map((img) => img.imageUrl?.trim())
    .filter((url): url is string => Boolean(url))
}

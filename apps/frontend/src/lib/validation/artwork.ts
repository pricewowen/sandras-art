// Admin artwork create/edit form validation and default values.
// Runs as a gate before buildArtworkFormData and the artwork-service create/update call.
import { FieldLimits } from '@/lib/validation/fieldLimits'
import { stripArtworkTitleQuotes, wrapArtworkTitleQuotes } from '@/lib/formatArtworkTitle'
import { todayDateInputValue } from '@/lib/formatCreatedDate'
import type { ArtworkDimUnit, ArtworkListing, ArtworkShape, ShopStatus } from '@/types'
import {
  dimUnitOptions,
  shapeOptions,
  validateDimPart,
} from '@/lib/validation/dimensions'
import { validateIsoDate } from '@/lib/validation/date'
import {
  IMAGE_ACCEPT,
  imageSizeHint,
  validateImageFiles,
} from '@/lib/validation/imageUpload'

export type ArtworkCategoryValue = 'wall-art' | 'table'

// Controlled form state for the admin artwork editor.
export interface ArtworkFormValues {
  title: string
  type: ArtworkCategoryValue | ''
  shape: ArtworkShape
  width: string
  height: string
  diameter: string
  dimUnit: ArtworkDimUnit
  style: string
  medium: string
  description: string
  price: string
  listingType: ArtworkListing
  shopStatus: ShopStatus | ''
  status: string
  /** Catalog / portfolio date as yyyy-MM-dd (API dateCreated). */
  listedAt: string
}

export type ArtworkFormErrors = Partial<
  Record<keyof ArtworkFormValues | 'images', string>
>

// Category select options for Wall Art versus Tables.
export const artworkCategoryOptions: { value: ArtworkCategoryValue; label: string }[] = [
  { value: 'wall-art', label: 'Wall Art' },
  { value: 'table', label: 'Tables' },
]

// Re-use shared dimension option lists from the validation module.
export const artworkShapeOptions = shapeOptions

export const artworkDimUnitOptions = dimUnitOptions

// Available / Sold options for shop listings only.
export const artworkShopStatusOptions: { value: ShopStatus; label: string }[] = [
  { value: 'available', label: 'Available' },
  { value: 'sold', label: 'Sold' },
]

// maxLength map for every text input in the artwork form.
export const artworkFieldMaxLength = {
  title: FieldLimits.artworkTitle,
  type: FieldLimits.artworkCategory,
  shape: FieldLimits.artworkShape,
  width: FieldLimits.dimPart,
  height: FieldLimits.dimPart,
  diameter: FieldLimits.dimPart,
  dimUnit: FieldLimits.artworkDimUnit,
  style: FieldLimits.artworkStyle,
  medium: FieldLimits.artworkMedium,
  description: FieldLimits.textLong,
  status: FieldLimits.artworkStatus,
  listingType: FieldLimits.artworkListingType,
  shopStatus: FieldLimits.artworkShopStatus,
  listedAt: 10,
  price: 11,
  images: FieldLimits.attachments,
} as const

export const artworkImageAccept = IMAGE_ACCEPT

// Hint string under the image upload control in the artwork editor.
export const artworkImageSizeHint = imageSizeHint()

// Shop price must be a non-negative decimal with up to two fraction digits.
function validatePrice(value: string): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) return 'Price is required.'
  // Digits and optional period fraction only. No locale commas.
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    return 'Enter a valid price using a period for decimals (up to 2 places).'
  }
  // Cap integer digits so the value fits DB / API numeric bounds.
  const [integerPart] = trimmed.split('.')
  if (integerPart.length > 8) {
    return 'Price is too large.'
  }
  const n = Number(trimmed)
  if (!Number.isFinite(n) || n < 0) {
    return 'Price must be 0 or greater.'
  }
  return undefined
}

// Single-field validator. Shape drives which dimension fields are required.
function validateArtworkField(
  field: keyof ArtworkFormValues,
  value: string,
  data: ArtworkFormValues,
): string | undefined {
  switch (field) {
    case 'title': {
      // Strip display quotes, require inner text, then measure the stored quoted length.
      const inner = stripArtworkTitleQuotes(value).trim()
      if (!inner) return 'Title is required.'
      const stored = wrapArtworkTitleQuotes(inner)
      if (stored.length > FieldLimits.artworkTitle) {
        return `Title must be ${FieldLimits.artworkTitle} characters or fewer.`
      }
      return undefined
    }
    case 'type':
      // Empty or unknown slug fails. Only wall-art and table go to artwork-service.
      if (!value.trim()) return 'Category is required.'
      if (value !== 'wall-art' && value !== 'table') {
        return 'Choose Wall Art or Tables.'
      }
      return undefined
    case 'shape':
      if (!value.trim()) return 'Shape is required.'
      if (value !== 'rectangle' && value !== 'circle') {
        return 'Choose Rectangle or Round.'
      }
      return undefined
    case 'width':
      // Rectangle requires width. Circle leaves width blank.
      return validateDimPart(value, 'width', data.shape === 'rectangle')
    case 'height':
      return validateDimPart(value, 'height', data.shape === 'rectangle')
    case 'diameter':
      // Circle requires diameter. Rectangle leaves diameter blank.
      return validateDimPart(value, 'diameter', data.shape === 'circle')
    case 'dimUnit':
      if (!value.trim()) return 'Unit is required.'
      if (value !== 'in' && value !== 'cm' && value !== 'ft') {
        return 'Choose a unit.'
      }
      return undefined
    case 'style':
      // Style is optional but still capped to the API column size.
      if (value.trim().length > FieldLimits.artworkStyle) {
        return `Style must be ${FieldLimits.artworkStyle} characters or fewer.`
      }
      return undefined
    case 'medium':
      if (!value.trim()) return 'Materials are required.'
      if (value.trim().length > FieldLimits.artworkMedium) {
        return `Materials must be ${FieldLimits.artworkMedium} characters or fewer.`
      }
      return undefined
    case 'description':
      if (value.trim().length > FieldLimits.textLong) {
        return `Description must be ${FieldLimits.textLong} characters or fewer.`
      }
      return undefined
    case 'price':
      // Shop and portfolio both require a valid CAD amount string.
      return validatePrice(value)
    case 'listedAt':
      // yyyy-MM-dd becomes dateCreated on the multipart create or update body.
      return validateIsoDate(value, 'Date')
    case 'listingType':
      if (value !== 'portfolio' && value !== 'shop') {
        return 'Listing type is invalid.'
      }
      return undefined
    case 'shopStatus':
      // Shop status matters only when listing type is shop.
      if (data.listingType === 'shop') {
        if (!value.trim()) return 'Shop status is required.'
        if (value !== 'available' && value !== 'sold') {
          return 'Choose Available or Sold.'
        }
      }
      return undefined
    case 'status':
      if (value.trim().length > FieldLimits.artworkStatus) {
        return `Status must be ${FieldLimits.artworkStatus} characters or fewer.`
      }
      return undefined
    default:
      return undefined
  }
}

// Validate all scalar fields plus new and existing image attachments.
// Callers block submit when hasArtworkErrors is true so bad data never reaches the mapper or API.
export async function validateArtworkForm(
  data: ArtworkFormValues,
  images: File[],
  existingImageCount = 0,
): Promise<ArtworkFormErrors> {
  const errors: ArtworkFormErrors = {}
  const fields: (keyof ArtworkFormValues)[] = [
    'title',
    'type',
    'shape',
    'width',
    'height',
    'diameter',
    'dimUnit',
    'style',
    'medium',
    'description',
    'price',
    'listedAt',
    'listingType',
    'shopStatus',
    'status',
  ]

  // Each field error becomes a key in the map shown under the matching input.
  for (const field of fields) {
    const fieldError = validateArtworkField(field, data[field], data)
    if (fieldError) errors[field] = fieldError
  }

  // Image pixel and type checks run last. Failures land under the images key.
  // Shop listings and portfolio works need at least one image (create and edit).
  const imageError = await validateImageFiles(images, existingImageCount, {
    minFiles: 1,
  })
  if (imageError) errors.images = imageError

  return errors
}

// True when the artwork error map still has at least one message.
export function hasArtworkErrors(errors: ArtworkFormErrors): boolean {
  return Object.keys(errors).length > 0
}

// Sensible defaults when opening the create form for shop or portfolio.
export function emptyArtworkForm(listing: ArtworkListing): ArtworkFormValues {
  // Pin listing type, today's date, and shop status when the listing is shop.
  return {
    // Quoted title mask starts as empty quotes so the caret sits inside.
    title: '""',
    type: '',
    shape: 'rectangle',
    width: '',
    height: '',
    diameter: '',
    dimUnit: 'in',
    style: '',
    medium: '',
    description: '',
    price: '',
    listingType: listing,
    shopStatus: listing === 'shop' ? 'available' : '',
    status: 'Available',
    listedAt: todayDateInputValue(),
  }
}

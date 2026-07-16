import { FieldLimits } from '@/lib/validation/fieldLimits'
import { stripArtworkTitleQuotes, wrapArtworkTitleQuotes } from '@/lib/formatArtworkTitle'
import { todayDateInputValue } from '@/lib/formatCreatedDate'
import type { ArtworkDimUnit, ArtworkListing, ArtworkShape, ShopStatus } from '@/types'

export type ArtworkCategoryValue = 'wall-art' | 'table'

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

export const artworkCategoryOptions: { value: ArtworkCategoryValue; label: string }[] = [
  { value: 'wall-art', label: 'Wall Art' },
  { value: 'table', label: 'Tables' },
]

export const artworkShapeOptions: { value: ArtworkShape; label: string }[] = [
  { value: 'rectangle', label: 'Rectangle' },
  { value: 'circle', label: 'Round' },
]

export const artworkDimUnitOptions: { value: ArtworkDimUnit; label: string }[] = [
  { value: 'in', label: 'in.' },
  { value: 'cm', label: 'cm' },
  { value: 'ft', label: 'ft' },
]

export const artworkShopStatusOptions: { value: ShopStatus; label: string }[] = [
  { value: 'available', label: 'Available' },
  { value: 'sold', label: 'Sold' },
]

export const artworkFieldMaxLength = {
  title: FieldLimits.artworkTitle,
  type: FieldLimits.artworkCategory,
  shape: FieldLimits.artworkShape,
  width: FieldLimits.artworkDimPart,
  height: FieldLimits.artworkDimPart,
  diameter: FieldLimits.artworkDimPart,
  dimUnit: FieldLimits.artworkDimUnit,
  style: FieldLimits.artworkStyle,
  medium: FieldLimits.artworkMedium,
  description: FieldLimits.textLong,
  status: FieldLimits.artworkStatus,
  listingType: FieldLimits.artworkListingType,
  shopStatus: FieldLimits.artworkShopStatus,
  listedAt: 10,
  images: FieldLimits.attachments,
} as const

export const artworkImageAccept = '.png,.jpg,.jpeg,image/png,image/jpeg'

const ARTWORK_IMAGE_MAX_BYTES = 10 * 1024 * 1024
/** Long / short edge limits. Either landscape or portrait may fit. */
const ARTWORK_IMAGE_MAX_WIDTH = 1920
const ARTWORK_IMAGE_MAX_HEIGHT = 1080
const ARTWORK_IMAGE_MIN_WIDTH = 800
const ARTWORK_IMAGE_MIN_HEIGHT = 600

export const artworkImageSizeHint = `PNG or JPEG · ${ARTWORK_IMAGE_MIN_WIDTH}×${ARTWORK_IMAGE_MIN_HEIGHT} to ${ARTWORK_IMAGE_MAX_WIDTH}×${ARTWORK_IMAGE_MAX_HEIGHT}`

const IMAGE_MIME_TYPES = new Set(['image/png', 'image/jpeg'])
const IMAGE_EXTENSION = /\.(png|jpe?g)$/i

function isAllowedArtworkImage(file: File) {
  const typeOk = !file.type || IMAGE_MIME_TYPES.has(file.type)
  const nameOk = IMAGE_EXTENSION.test(file.name)
  return typeOk && nameOk
}

function fitsMaxBox(width: number, height: number): boolean {
  return (
    (width <= ARTWORK_IMAGE_MAX_WIDTH && height <= ARTWORK_IMAGE_MAX_HEIGHT) ||
    (width <= ARTWORK_IMAGE_MAX_HEIGHT && height <= ARTWORK_IMAGE_MAX_WIDTH)
  )
}

function meetsMinBox(width: number, height: number): boolean {
  return (
    (width >= ARTWORK_IMAGE_MIN_WIDTH && height >= ARTWORK_IMAGE_MIN_HEIGHT) ||
    (width >= ARTWORK_IMAGE_MIN_HEIGHT && height >= ARTWORK_IMAGE_MIN_WIDTH)
  )
}

async function readImagePixelSize(
  file: File,
): Promise<{ width: number; height: number } | null> {
  // Prefer createImageBitmap then fall back to an Image element for dimensions.
  try {
    if (typeof createImageBitmap === 'function') {
      const bitmap = await createImageBitmap(file)
      const size = { width: bitmap.width, height: bitmap.height }
      bitmap.close()
      return size
    }
  } catch {
    // Fall through to HTMLImageElement probe
  }

  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      const size = { width: image.naturalWidth, height: image.naturalHeight }
      URL.revokeObjectURL(url)
      resolve(size)
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      resolve(null)
    }
    image.src = url
  })
}

async function validateArtworkImages(
  files: File[],
  existingCount = 0,
): Promise<string | undefined> {
  if (existingCount + files.length > artworkFieldMaxLength.images) {
    return `You can have up to ${artworkFieldMaxLength.images} images.`
  }

  for (const file of files) {
    if (!isAllowedArtworkImage(file)) {
      return 'Images must be PNG or JPEG.'
    }
    if (file.size > ARTWORK_IMAGE_MAX_BYTES) {
      return 'Each image must be 10 MB or smaller.'
    }

    const size = await readImagePixelSize(file)
    if (!size || size.width < 1 || size.height < 1) {
      return 'Could not read one of the images. Try another PNG or JPEG.'
    }
    if (!meetsMinBox(size.width, size.height)) {
      return `Each image must be at least ${ARTWORK_IMAGE_MIN_WIDTH}×${ARTWORK_IMAGE_MIN_HEIGHT} pixels.`
    }
    if (!fitsMaxBox(size.width, size.height)) {
      return `Each image must fit within ${ARTWORK_IMAGE_MAX_WIDTH}×${ARTWORK_IMAGE_MAX_HEIGHT} pixels.`
    }
  }

  return undefined
}

function validatePrice(value: string): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) return 'Price is required.'
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    return 'Enter a valid price (up to 2 decimal places).'
  }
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

function isPositiveNumber(value: string) {
  const n = Number(value)
  return Number.isFinite(n) && n > 0
}

function validateArtworkField(
  field: keyof ArtworkFormValues,
  value: string,
  data: ArtworkFormValues,
): string | undefined {
  switch (field) {
    case 'title': {
      const inner = stripArtworkTitleQuotes(value).trim()
      if (!inner) return 'Title is required.'
      const stored = wrapArtworkTitleQuotes(inner)
      if (stored.length > FieldLimits.artworkTitle) {
        return `Title must be ${FieldLimits.artworkTitle} characters or fewer.`
      }
      return undefined
    }
    case 'type':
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
      if (data.shape === 'rectangle') {
        if (!value.trim()) return 'Width is required.'
        if (!isPositiveNumber(value)) return 'Enter a valid width.'
      }
      if (value.trim().length > FieldLimits.artworkDimPart) {
        return `Must be ${FieldLimits.artworkDimPart} characters or fewer.`
      }
      return undefined
    case 'height':
      if (data.shape === 'rectangle') {
        if (!value.trim()) return 'Height is required.'
        if (!isPositiveNumber(value)) return 'Enter a valid height.'
      }
      if (value.trim().length > FieldLimits.artworkDimPart) {
        return `Must be ${FieldLimits.artworkDimPart} characters or fewer.`
      }
      return undefined
    case 'diameter':
      if (data.shape === 'circle') {
        if (!value.trim()) return 'Diameter is required.'
        if (!isPositiveNumber(value)) return 'Enter a valid diameter.'
      }
      if (value.trim().length > FieldLimits.artworkDimPart) {
        return `Must be ${FieldLimits.artworkDimPart} characters or fewer.`
      }
      return undefined
    case 'dimUnit':
      if (!value.trim()) return 'Unit is required.'
      if (value !== 'in' && value !== 'cm' && value !== 'ft') {
        return 'Choose a unit.'
      }
      return undefined
    case 'style':
      if (value.trim().length > FieldLimits.artworkStyle) {
        return `Style must be ${FieldLimits.artworkStyle} characters or fewer.`
      }
      return undefined
    case 'medium':
      if (!value.trim()) return 'Medium is required.'
      if (value.trim().length > FieldLimits.artworkMedium) {
        return `Medium must be ${FieldLimits.artworkMedium} characters or fewer.`
      }
      return undefined
    case 'description':
      if (value.trim().length > FieldLimits.textLong) {
        return `Description must be ${FieldLimits.textLong} characters or fewer.`
      }
      return undefined
    case 'price':
      return validatePrice(value)
    case 'listedAt':
      if (!value.trim()) return 'Date is required.'
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
        return 'Enter a valid date.'
      }
      return undefined
    case 'listingType':
      if (value !== 'portfolio' && value !== 'shop') {
        return 'Listing type is invalid.'
      }
      return undefined
    case 'shopStatus':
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

export async function validateArtworkForm(
  data: ArtworkFormValues,
  images: File[],
  existingImageCount = 0,
): Promise<ArtworkFormErrors> {
  // Field rules run first then async image checks fill the error map.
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

  for (const field of fields) {
    const fieldError = validateArtworkField(field, data[field], data)
    if (fieldError) errors[field] = fieldError
  }

  const imageError = await validateArtworkImages(images, existingImageCount)
  if (imageError) errors.images = imageError

  return errors
}

export function hasArtworkErrors(errors: ArtworkFormErrors): boolean {
  return Object.keys(errors).length > 0
}

export function emptyArtworkForm(listing: ArtworkListing): ArtworkFormValues {
  // Create defaults pin listing type, today's date, and shop status when needed.
  return {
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

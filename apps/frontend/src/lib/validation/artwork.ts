// Admin artwork create/edit form validation and default values.
// Runs as a gate before buildArtworkFormData and the artwork-service create/update call.
import { FieldLimits } from '@/lib/validation/fieldLimits'
import { stripArtworkTitleQuotes, wrapArtworkTitleQuotes } from '@/lib/format'
import { todayDateInputValue } from '@/lib/format'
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
import {
  TAXONOMY_MAX_MATERIALS,
  TAXONOMY_MAX_NAME_LENGTH,
  TAXONOMY_MAX_STYLES,
  TAXONOMY_MIN_NAME_LENGTH,
  isValidTaxonomyName,
  normalizeTaxonomyList,
} from '@/lib/taxonomy'

// Controlled form state for the admin artwork editor.
export interface ArtworkFormValues {
  title: string
  // API category. Fixed to wall-art or table, matching the Category select options.
  type: string
  shape: ArtworkShape
  // Rectangle uses width and height. Circle uses diameter only.
  width: string
  height: string
  diameter: string
  dimUnit: ArtworkDimUnit
  styles: string[]
  materials: string[]
  description: string
  // CAD amount string. Mapper turns this into the API price field.
  price: string
  listingType: ArtworkListing
  // Only meaningful when listingType is shop.
  shopStatus: ShopStatus | ''
  status: string
  /** Catalog / portfolio date as yyyy-MM-dd (API dateCreated). */
  listedAt: string
}

// Field key to message map shown under inputs. Includes images for uploads.
export type ArtworkFormErrors = Partial<
  Record<keyof ArtworkFormValues | 'images', string>
>

// Fixed Category options. Wall Art or Tables only, matching artwork-service normalizeCategory.
export const artworkCategoryOptions: { value: string; label: string }[] = [
  { value: 'wall-art', label: 'Wall Art' },
  { value: 'table', label: 'Tables' },
]

// Re-use shared dimension option lists from the validation module.
export const artworkShapeOptions = shapeOptions

// Same unit list as commission so both forms stay aligned with artwork-service.
export const artworkDimUnitOptions = dimUnitOptions

// Available / Sold options for shop listings only.
export const artworkShopStatusOptions: { value: ShopStatus; label: string }[] = [
  { value: 'available', label: 'Available' },
  { value: 'sold', label: 'Sold' },
]

// maxLength map for every text input in the artwork form.
// Values mirror FieldLimits and artwork-service column or @Size bounds.
export const artworkFieldMaxLength = {
  title: FieldLimits.artworkTitle,
  type: FieldLimits.artworkCategory,
  shape: FieldLimits.artworkShape,
  width: FieldLimits.dimPart,
  height: FieldLimits.dimPart,
  diameter: FieldLimits.dimPart,
  dimUnit: FieldLimits.artworkDimUnit,
  description: FieldLimits.textLong,
  status: FieldLimits.artworkStatus,
  listingType: FieldLimits.artworkListingType,
  shopStatus: FieldLimits.artworkShopStatus,
  // HTML date inputs are always ten chars as yyyy-MM-dd.
  listedAt: 10,
  // Digits plus optional period and two fraction digits, with headroom for large CAD amounts.
  price: 11,
  images: FieldLimits.attachments,
} as const

// Same accept string as commission uploads so both hit the shared image rules.
export const artworkImageAccept = IMAGE_ACCEPT

// Hint string under the image upload control in the artwork editor.
export const artworkImageSizeHint = imageSizeHint()

// Shop price must be a non-negative decimal with up to two fraction digits.
// Keeps the string compatible with artwork-service BigDecimal parsing.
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
      // Stored length must fit artwork_title VARCHAR and FieldLimits.artworkTitle.
      const inner = stripArtworkTitleQuotes(value).trim()
      if (!inner) return 'Title is required.'
      const stored = wrapArtworkTitleQuotes(inner)
      if (stored.length > FieldLimits.artworkTitle) {
        return `Title must be ${FieldLimits.artworkTitle} characters or fewer.`
      }
      return undefined
    }
    case 'type': {
      // Required. Only the fixed Wall Art (wall-art) or Tables (table) values are accepted.
      const trimmed = value.trim()
      if (!trimmed) return 'Category is required.'
      if (trimmed === 'wall-art' || trimmed === 'table') return undefined
      return 'Choose Wall Art or Tables.'
    }
    case 'shape':
      // Rectangle versus circle decides which dimension columns the mapper fills.
      if (!value.trim()) return 'Shape is required.'
      if (value !== 'rectangle' && value !== 'circle') {
        return 'Choose Rectangle or Round.'
      }
      return undefined
    case 'width':
      // Rectangle requires width. Circle leaves width blank.
      return validateDimPart(value, 'width', data.shape === 'rectangle', data.dimUnit)
    case 'height':
      return validateDimPart(value, 'height', data.shape === 'rectangle', data.dimUnit)
    case 'diameter':
      // Circle requires diameter. Rectangle leaves diameter blank.
      return validateDimPart(value, 'diameter', data.shape === 'circle', data.dimUnit)
    case 'dimUnit':
      // Must match ArtworkDimUnit and artwork-service dim_unit column values.
      if (!value.trim()) return 'Unit is required.'
      if (value !== 'in' && value !== 'cm' && value !== 'ft') {
        return 'Choose a unit.'
      }
      return undefined
    case 'description':
      // Required long text. Cap matches FieldLimits.textLong and VARCHAR(2000).
      if (!value.trim()) return 'Description is required.'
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
      // portfolio versus shop controls public catalog routes and shopStatus rules.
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
      // Free-text studio status. Still capped to the DB column width.
      if (value.trim().length > FieldLimits.artworkStatus) {
        return `Status must be ${FieldLimits.artworkStatus} characters or fewer.`
      }
      return undefined
    case 'materials':
    case 'styles':
      // Array fields are validated in validateTaxonomyFields.
      return undefined
    default:
      return undefined
  }
}

function validateTaxonomyFields(data: ArtworkFormValues): ArtworkFormErrors {
  const errors: ArtworkFormErrors = {}
  const materials = normalizeTaxonomyList(data.materials, TAXONOMY_MAX_MATERIALS + 1)
  if (materials.length < 1) {
    errors.materials = 'Select at least one material.'
  } else if (materials.length > TAXONOMY_MAX_MATERIALS) {
    errors.materials = `Choose at most ${TAXONOMY_MAX_MATERIALS} materials.`
  } else if (materials.some((name) => name.length < TAXONOMY_MIN_NAME_LENGTH)) {
    errors.materials = `Each material must be at least ${TAXONOMY_MIN_NAME_LENGTH} characters.`
  } else if (materials.some((name) => name.length > TAXONOMY_MAX_NAME_LENGTH)) {
    errors.materials = `Each material must be ${TAXONOMY_MAX_NAME_LENGTH} characters or fewer.`
  } else if (materials.some((name) => !isValidTaxonomyName(name))) {
    errors.materials =
      'Materials can only include letters, spaces, hyphens, and apostrophes.'
  }

  const styles = normalizeTaxonomyList(data.styles, TAXONOMY_MAX_STYLES + 1)
  if (styles.length < 1) {
    errors.styles = 'Select at least one style.'
  } else if (styles.length > TAXONOMY_MAX_STYLES) {
    errors.styles = `Choose at most ${TAXONOMY_MAX_STYLES} styles.`
  } else if (styles.some((name) => name.length < TAXONOMY_MIN_NAME_LENGTH)) {
    errors.styles = `Each style must be at least ${TAXONOMY_MIN_NAME_LENGTH} characters.`
  } else if (styles.some((name) => name.length > TAXONOMY_MAX_NAME_LENGTH)) {
    errors.styles = `Each style must be ${TAXONOMY_MAX_NAME_LENGTH} characters or fewer.`
  } else if (styles.some((name) => !isValidTaxonomyName(name))) {
    errors.styles = 'Styles can only include letters, spaces, hyphens, and apostrophes.'
  }
  return errors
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
    'description',
    'price',
    'listedAt',
    'listingType',
    'shopStatus',
    'status',
  ]

  // Each field error becomes a key in the map shown under the matching input.
  for (const field of fields) {
    const fieldValue = data[field]
    if (typeof fieldValue !== 'string') continue
    const fieldError = validateArtworkField(field, fieldValue, data)
    if (fieldError) errors[field] = fieldError
  }

  Object.assign(errors, validateTaxonomyFields(data))

  // Image pixel and type checks run last. Failures land under the images key.
  // Shop listings and portfolio works need at least one image (create and edit).
  // existingImageCount covers keep-existing edits so we do not force a re-upload.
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
    // Default category so the select value matches what the browser shows.
    type: 'wall-art',
    // Default to rectangle so width and height show first.
    shape: 'rectangle',
    width: '',
    height: '',
    diameter: '',
    // Inches match the most common studio measurement unit.
    dimUnit: 'in',
    styles: [],
    materials: [],
    description: '',
    price: '',
    listingType: listing,
    // Shop create starts Available. Portfolio leaves shopStatus empty.
    shopStatus: listing === 'shop' ? 'available' : '',
    status: 'Available',
    // Today becomes the initial dateCreated until the admin changes it.
    listedAt: todayDateInputValue(),
  }
}

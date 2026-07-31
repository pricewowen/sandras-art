import { wrapArtworkTitleQuotes } from '@/lib/format'
import type { ArtworkFormValues } from '@/lib/validation/artwork'
import type { ArtworkListing } from '@/types'

export type ArtworkFormMode = 'create' | 'edit'

// Submit button label depends on create vs edit and shop vs portfolio.
export function primaryLabel(mode: ArtworkFormMode, listing: ArtworkListing): string {
  if (mode === 'edit') return 'Save changes'
  return listing === 'shop' ? 'Add listing' : 'Add work'
}

// Header title and lede for the multipart ArtworkForm shell.
export function sectionCopy(mode: ArtworkFormMode, listing: ArtworkListing) {
  if (listing === 'shop') {
    return {
      title: mode === 'edit' ? 'Listing details' : 'New listing',
      description:
        mode === 'edit'
          ? 'Update details and photos.'
          : 'Add details and photos.',
    }
  }
  return {
    title: mode === 'edit' ? 'Work details' : 'New work',
    description:
      mode === 'edit'
        ? 'Update details and photos.'
        : 'Add details and photos.',
  }
}

function normalizeArtworkValues(values: ArtworkFormValues): ArtworkFormValues {
  // Trim text fields before dirty check and before FormData build.
  // Title is always stored with wrapping quotes for catalog display.
  return {
    ...values,
    title: wrapArtworkTitleQuotes(values.title),
    style: values.style.trim(),
    medium: values.medium.trim(),
    description: values.description.trim(),
    width: values.width.trim(),
    height: values.height.trim(),
    diameter: values.diameter.trim(),
    price: values.price.trim(),
    status: values.status.trim(),
    listedAt: values.listedAt.trim(),
    shopStatus: values.shopStatus,
    type: values.type,
    shape: values.shape,
    dimUnit: values.dimUnit,
    listingType: values.listingType,
  }
}

export function artworkFormEquals(a: ArtworkFormValues, b: ArtworkFormValues) {
  // Field-by-field compare after normalization for edit dirty detection.
  // Gallery slot order is compared separately in ArtworkForm, not here.
  const left = normalizeArtworkValues(a)
  const right = normalizeArtworkValues(b)
  const keys = Object.keys(left) as (keyof ArtworkFormValues)[]
  return keys.every((key) => left[key] === right[key])
}
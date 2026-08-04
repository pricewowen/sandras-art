import { wrapArtworkTitleQuotes } from '@/lib/format'
import type { ArtworkFormValues } from '@/lib/validation/artwork'
import type { ArtworkListing } from '@/types'
import {
  TAXONOMY_MAX_MATERIALS,
  TAXONOMY_MAX_STYLES,
  normalizeTaxonomyList,
} from '@/lib/taxonomy'

// create opens a blank CMS form. edit hydrates from mapArtworkToFormValues after getArtworkById.
export type ArtworkFormMode = 'create' | 'edit'

// Submit button label depends on create vs edit and shop vs portfolio.
// Shop create says Add listing. Portfolio create says Add work. Edit always says Save changes.
export function primaryLabel(mode: ArtworkFormMode, listing: ArtworkListing): string {
  if (mode === 'edit') return 'Save changes'
  return listing === 'shop' ? 'Add listing' : 'Add work'
}

// Header title and lede for the multipart ArtworkForm shell.
// Listing wording is for shop. Work wording is for portfolio. Same photo helper copy either way.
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
  // Trim text fields before dirty check. Validate and buildArtworkFormData run later on submit.
  // Title is always stored with wrapping quotes for catalog display in artwork-service.
  return {
    ...values,
    title: wrapArtworkTitleQuotes(values.title),
    styles: normalizeTaxonomyList(values.styles, TAXONOMY_MAX_STYLES),
    materials: normalizeTaxonomyList(values.materials, TAXONOMY_MAX_MATERIALS),
    description: values.description.trim(),
    // Size strings trimmed so whitespace-only edits do not look dirty.
    width: values.width.trim(),
    height: values.height.trim(),
    diameter: values.diameter.trim(),
    // Price stays a string here. CadPriceInput and validateArtworkForm own the format.
    price: values.price.trim(),
    status: values.status.trim(),
    // YYYY-MM-DD listed date becomes dateCreated on the multipart body later.
    listedAt: values.listedAt.trim(),
    // Enum-like fields stay as selected. No trim needed.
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
  // True means Save stays disabled because nothing meaningful changed.
  return keys.every((key) => {
    const lv = left[key]
    const rv = right[key]
    if (Array.isArray(lv) && Array.isArray(rv)) {
      return lv.length === rv.length && lv.every((item, i) => item === rv[i])
    }
    return lv === rv
  })
}

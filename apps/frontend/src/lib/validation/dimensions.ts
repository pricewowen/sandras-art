import { FieldLimits } from '@/lib/validation/fieldLimits'
import type { ArtworkDimUnit, ArtworkShape } from '@/types'

// Dimension helpers shared by artwork and commission forms before API submit.
// Select options shown in dimension pickers across forms.
// Values must match ArtworkShape and the shape columns in artwork-service and commission-service.
export const shapeOptions: { value: ArtworkShape; label: string }[] = [
  { value: 'rectangle', label: 'Rectangle' },
  { value: 'circle', label: 'Round' },
]

// Unit labels shown beside width, height, and diameter inputs.
// Values must match ArtworkDimUnit and dim_unit columns on both services.
export const dimUnitOptions: { value: ArtworkDimUnit; label: string }[] = [
  { value: 'in', label: 'in.' },
  { value: 'cm', label: 'cm' },
  { value: 'ft', label: 'ft' },
]

// True when the trimmed string parses to a finite number greater than zero.
// Zero and negative sizes are rejected before the mapper builds API payloads.
function isPositiveNumber(value: string): boolean {
  const n = Number(value.trim())
  return Number.isFinite(n) && n > 0
}

// Narrow string to a known unit value for type-safe form state.
export function isValidDimUnit(value: string): value is ArtworkDimUnit {
  return value === 'in' || value === 'cm' || value === 'ft'
}

// Build a human-readable size string for detail views and commission API dimensions.
/** Shared display string for commission + artwork. */
export function formatDimensionsDisplay(
  shape: string | null | undefined,
  width: string | null | undefined,
  height: string | null | undefined,
  diameter: string | null | undefined,
  dimUnit: string | null | undefined,
): string | null {
  // Missing unit leaves the number alone so partial studio data still renders.
  const unitSuffix =
    dimUnit == null || dimUnit.trim() === '' ? '' : ` ${dimUnit.trim()}`
  // Round pieces show diameter with a diameter symbol prefix.
  if (shape?.toLowerCase() === 'circle') {
    const d = diameter?.trim()
    if (!d) return null
    return (`Ø ${d}${unitSuffix}`).trim()
  }
  const w = width?.trim() ?? ''
  const h = height?.trim() ?? ''
  if (!w && !h) return null
  // Both width and height present use a multiplication sign between them.
  if (w && h) return (`${w} × ${h}${unitSuffix}`).trim()
  // Partial input still shows whatever single dimension exists.
  return (`${w || h}${unitSuffix}`).trim()
}

// Validate one width, height, or diameter field with optional required flag.
// Shape decides which parts are required before the form mapper builds the API payload.
// Length cap matches FieldLimits.dimPart shared with DB digit-string columns.
export function validateDimPart(
  value: string,
  label: string,
  required: boolean,
): string | undefined {
  const trimmed = value.trim()
  // Blank is fine when the sibling shape does not use this part.
  if (!trimmed) {
    return required ? `Enter a ${label}.` : undefined
  }
  if (trimmed.length > FieldLimits.dimPart) {
    return `Must be ${FieldLimits.dimPart} characters or fewer.`
  }
  if (!isPositiveNumber(trimmed)) {
    return `Enter a valid ${label}.`
  }
  return undefined
}

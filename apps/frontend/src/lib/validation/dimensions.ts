import { FieldLimits } from '@/lib/validation/fieldLimits'

// Shared shape and unit types for commission and artwork dimension fields.
export type DimShape = 'rectangle' | 'circle'
export type DimUnit = 'in' | 'cm' | 'ft'

// Select options shown in dimension pickers across forms.
export const shapeOptions: { value: DimShape; label: string }[] = [
  { value: 'rectangle', label: 'Rectangle' },
  { value: 'circle', label: 'Round' },
]

export const dimUnitOptions: { value: DimUnit; label: string }[] = [
  { value: 'in', label: 'in.' },
  { value: 'cm', label: 'cm' },
  { value: 'ft', label: 'ft' },
]

// True when the trimmed string parses to a finite number greater than zero.
export function isPositiveNumber(value: string): boolean {
  const n = Number(value.trim())
  return Number.isFinite(n) && n > 0
}

// Narrow string to a known unit value for type-safe form state.
export function isValidDimUnit(value: string): value is DimUnit {
  return value === 'in' || value === 'cm' || value === 'ft'
}

// Narrow string to rectangle or circle for conditional required fields.
export function isValidDimShape(value: string): value is DimShape {
  return value === 'rectangle' || value === 'circle'
}

// Build a human-readable size string for detail views and summaries.
/** Shared display string for commission + artwork. */
export function formatDimensionsDisplay(
  shape: string | null | undefined,
  width: string | null | undefined,
  height: string | null | undefined,
  diameter: string | null | undefined,
  dimUnit: string | null | undefined,
): string | null {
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
export function validateDimPart(
  value: string,
  label: string,
  required: boolean,
): string | undefined {
  const trimmed = value.trim()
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

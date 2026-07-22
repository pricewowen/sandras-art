import { FieldLimits } from '@/lib/validation/fieldLimits'

export type DimShape = 'rectangle' | 'circle'
export type DimUnit = 'in' | 'cm' | 'ft'

export const shapeOptions: { value: DimShape; label: string }[] = [
  { value: 'rectangle', label: 'Rectangle' },
  { value: 'circle', label: 'Round' },
]

export const dimUnitOptions: { value: DimUnit; label: string }[] = [
  { value: 'in', label: 'in.' },
  { value: 'cm', label: 'cm' },
  { value: 'ft', label: 'ft' },
]

export function isPositiveNumber(value: string): boolean {
  const n = Number(value.trim())
  return Number.isFinite(n) && n > 0
}

export function isValidDimUnit(value: string): value is DimUnit {
  return value === 'in' || value === 'cm' || value === 'ft'
}

export function isValidDimShape(value: string): value is DimShape {
  return value === 'rectangle' || value === 'circle'
}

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
  if (shape?.toLowerCase() === 'circle') {
    const d = diameter?.trim()
    if (!d) return null
    return (`Ø ${d}${unitSuffix}`).trim()
  }
  const w = width?.trim() ?? ''
  const h = height?.trim() ?? ''
  if (!w && !h) return null
  if (w && h) return (`${w} × ${h}${unitSuffix}`).trim()
  return (`${w || h}${unitSuffix}`).trim()
}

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

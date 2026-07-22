import { FieldLimits } from '@/lib/validation/fieldLimits'

const POSTAL_LOOSE = /^[A-Za-z]\d[A-Za-z][ ]?\d[A-Za-z]\d$/

/** Normalize to `A1A 1A1` or null if invalid. */
export function normalizePostalCode(value: string): string | null {
  const compact = value.replace(/\s+/g, '').toUpperCase()
  if (!/^[A-Z]\d[A-Z]\d[A-Z]\d$/.test(compact)) return null
  return `${compact.slice(0, 3)} ${compact.slice(3)}`
}

export function isValidPostalCode(value: string): boolean {
  const trimmed = value.trim()
  if (!trimmed) return false
  if (!POSTAL_LOOSE.test(trimmed.replace(/\s+/g, (m) => (m.length ? ' ' : '')))) {
    // Allow with or without space
    if (!POSTAL_LOOSE.test(trimmed) && !/^[A-Za-z]\d[A-Za-z]\d[A-Za-z]\d$/.test(trimmed.replace(/\s/g, ''))) {
      return false
    }
  }
  return normalizePostalCode(trimmed) !== null
}

export function validatePostalCode(
  value: string,
  required = false,
): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) {
    return required ? 'Postal code is required.' : undefined
  }
  if (trimmed.length > FieldLimits.postalCode + 1) {
    // allow typing without space briefly
  }
  if (!normalizePostalCode(trimmed)) {
    return 'Enter a Canadian postal code (e.g. T2P 1J9).'
  }
  return undefined
}

import { FieldLimits } from '@/lib/validation/fieldLimits'

/**
 * Shared person-name cleanup and validation.
 * Keep NAME_PATTERN in sync with Java PersonNames.NAME_PATTERN (do not merge).
 */
const NAME_PATTERN = new RegExp("^[\\p{L}]+(?:[ '\\-][\\p{L}]+)*$", 'u')

/** Apostrophe-like characters (curly, modifier, grave, acute) become ASCII `'`. */
const APOSTROPHE_LIKE = /[\u2018\u2019\u02BC\u00B4\u0060]/g

/** Minimum length after normalize (aligned with API @Size(min = 2) and DB CHECK). */
export const PERSON_NAME_MIN_LENGTH = 2

/** Trim, collapse spaces, normalize apostrophe-like characters to ASCII `'`. */
export function normalizePersonName(value: string): string {
  return value
    .replace(APOSTROPHE_LIKE, "'")
    .trim()
    .replace(/\s+/g, ' ')
}

/** Field-specific error or undefined when valid. Used before auth / commission / shop API calls. */
export function validatePersonName(
  value: string,
  label: string,
): string | undefined {
  const normalized = normalizePersonName(value)
  if (!normalized) return `${label} is required.`
  if (normalized.length < PERSON_NAME_MIN_LENGTH) {
    return `${label} must be at least ${PERSON_NAME_MIN_LENGTH} characters.`
  }
  if (normalized.length > FieldLimits.name) {
    return `${label} must be ${FieldLimits.name} characters or fewer.`
  }
  if (!NAME_PATTERN.test(normalized)) {
    return `${label} can only include letters, spaces, hyphens, and apostrophes.`
  }
  return undefined
}

import { FieldLimits } from '@/lib/validation/fieldLimits'

/**
 * Unicode letters, spaces, hyphen, apostrophe after normalizing curly quotes to straight ones.
 * Built via RegExp constructor so tsc target quirks don't reject the `u` flag on literals.
 * Keep in sync with Java `PersonNames.NAME_PATTERN` in libs/common-security (do not merge).
 */
const NAME_PATTERN = new RegExp("^[\\p{L}]+(?:[ '\\-][\\p{L}]+)*$", 'u')

/** Apostrophe-like characters (curly, modifier, grave, acute) become ASCII `'`. */
const APOSTROPHE_LIKE = /[\u2018\u2019\u02BC\u00B4\u0060]/g

// Clean user input before validation and before sending to the API.
/** Trim, collapse spaces, normalize apostrophe-like characters to ASCII `'`. */
export function normalizePersonName(value: string): string {
  // Order matters. Normalize apostrophes first, then trim and collapse spaces.
  return value
    .replace(APOSTROPHE_LIKE, "'")
    .trim()
    .replace(/\s+/g, ' ')
}

// Returns a field-specific error message or undefined when the name is valid.
// Used by sign-up and commission contact steps before auth-service or commission-service calls.
export function validatePersonName(
  value: string,
  label: string,
): string | undefined {
  const normalized = normalizePersonName(value)
  if (!normalized) return `${label} is required.`
  // Cap matches FieldLimits.name and auth-service or commission name columns.
  if (normalized.length > FieldLimits.name) {
    return `${label} must be ${FieldLimits.name} characters or fewer.`
  }
  // Reject digits and punctuation outside hyphen and apostrophe.
  // Pattern matches PersonNames on the Java side so FE and API agree.
  if (!NAME_PATTERN.test(normalized)) {
    return `${label} can only include letters, spaces, hyphens, and apostrophes.`
  }
  return undefined
}

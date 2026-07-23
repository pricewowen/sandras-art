import { FieldLimits } from '@/lib/validation/fieldLimits'

// Unicode letters, spaces, hyphen, and apostrophe after normalizing curly quotes.
/**
 * Unicode letters, spaces, hyphen, apostrophe after normalizing curly quotes to straight ones.
 * Built via RegExp constructor so tsc target quirks don't reject the `u` flag on literals.
 */
const NAME_PATTERN = new RegExp("^[\\p{L}]+(?:[ '\\-][\\p{L}]+)*$", 'u')

// Clean user input before validation and before sending to the API.
/** Trim, collapse spaces, normalize curly apostrophe. */
export function normalizePersonName(value: string): string {
  return value
    .replace(/\u2019/g, "'")
    .trim()
    .replace(/\s+/g, ' ')
}

// Boolean check used by submit guards without building error strings.
export function isValidPersonName(value: string): boolean {
  const normalized = normalizePersonName(value)
  if (!normalized) return false
  if (normalized.length > FieldLimits.name) return false
  return NAME_PATTERN.test(normalized)
}

// Returns a field-specific error message or undefined when the name is valid.
export function validatePersonName(
  value: string,
  label: string,
): string | undefined {
  const normalized = normalizePersonName(value)
  if (!normalized) return `${label} is required.`
  if (normalized.length > FieldLimits.name) {
    return `${label} must be ${FieldLimits.name} characters or fewer.`
  }
  if (!NAME_PATTERN.test(normalized)) {
    return `${label} can only include letters, spaces, hyphens, and apostrophes.`
  }
  return undefined
}

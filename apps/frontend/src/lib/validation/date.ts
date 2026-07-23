import { FieldLimits } from '@/lib/validation/fieldLimits'

// Strict yyyy-MM-dd shape before we parse calendar parts.
/** ISO date `yyyy-MM-dd`. */
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

// Reject malformed strings and impossible calendar dates like 2024-02-31.
export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value.trim())) return false
  const [y, m, d] = value.trim().split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  )
}

// Returns a user-facing error string or undefined when the value is valid.
export function validateIsoDate(
  value: string,
  label = 'Date',
  required = true,
): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) return required ? `${label} is required.` : undefined
  if (!isValidIsoDate(trimmed)) return `${label} must be YYYY-MM-DD.`
  return undefined
}

// Re-export so date helpers and forms share one limits source.
export { FieldLimits }

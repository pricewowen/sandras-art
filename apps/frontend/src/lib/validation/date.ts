// Strict yyyy-MM-dd shape before we parse the calendar parts.
// Shared by artwork listedAt and commission timelineDate before API submit.
/** ISO date `yyyy-MM-dd`. */
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

// Reject malformed strings and impossible calendar dates like 2024-02-31.
function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value.trim())) return false
  const [y, m, d] = value.trim().split('-').map(Number)
  // Rebuild in UTC and compare parts so Feb 31 and similar dates fail.
  // Local timezone quirks would otherwise accept some invalid day values.
  const dt = new Date(Date.UTC(y, m - 1, d))
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  )
}

// Returns a user-facing error string or undefined when the value is valid.
// Used by artwork listedAt and commission timelineDate before submit to the API.
// label becomes the subject of required and format messages.
export function validateIsoDate(
  value: string,
  label = 'Date',
  required = true,
): string | undefined {
  const trimmed = value.trim()
  // Optional dates skip the empty check when callers pass required false.
  if (!trimmed) return required ? `${label} is required.` : undefined
  if (!isValidIsoDate(trimmed)) return `${label} must be YYYY-MM-DD.`
  return undefined
}

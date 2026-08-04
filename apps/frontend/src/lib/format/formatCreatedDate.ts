/** YYYY-MM-DD for date inputs and default listed-at values. */
// Used when admin artwork forms need a default listed date before save.
export function todayDateInputValue(): string {
  // UTC ISO date portion matches HTML date input value shape.
  return new Date().toISOString().slice(0, 10)
}

/** Upper bound for commission needed-by date inputs (today + years). Caps 6-digit year spin. */
export function maxTimelineDateInputValue(yearsAhead = 5): string {
  const date = new Date()
  date.setUTCFullYear(date.getUTCFullYear() + yearsAhead)
  return date.toISOString().slice(0, 10)
}

/**
 * Catalog / listing date display helpers (absolute labels + YYYY-MM-DD keys).
 */

// Long-form English date for artwork detail and admin read views.
export function formatCreatedDate(isoDate: string): string | undefined {
  if (!isoDate) return undefined
  // Date-only strings get noon so timezone shifts do not flip the calendar day.
  const date = new Date(isoDate.includes('T') ? isoDate : `${isoDate}T12:00:00`)
  if (!Number.isFinite(date.getTime())) return undefined
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

/** Normalize artwork / filter dates to YYYY-MM-DD for range compares. */
export function toDateKey(isoDate: string): string | null {
  // listedAt (ISO or date-only) to YYYY-MM-DD so portfolio from/to filters can string-compare.
  if (!isoDate) return null
  const date = new Date(isoDate.includes('T') ? isoDate : `${isoDate}T12:00:00`)
  if (!Number.isFinite(date.getTime())) return null
  // Build from local calendar parts so the key matches what the user picked.
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

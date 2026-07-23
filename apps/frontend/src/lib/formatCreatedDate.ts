/** YYYY-MM-DD for date inputs and default listed-at values. */
export function todayDateInputValue(): string {
  return new Date().toISOString().slice(0, 10)
}

/**
 * Catalog / listing date display helpers (absolute labels + YYYY-MM-DD keys).
 */

// Long-form English date for artwork detail and admin read views.
export function formatCreatedDate(isoDate: string): string | undefined {
  if (!isoDate) return undefined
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
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

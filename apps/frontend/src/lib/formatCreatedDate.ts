/**
 * Catalog / listing date display helpers (absolute labels + YYYY-MM-DD keys).
 */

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
  if (!isoDate) return null
  const date = new Date(isoDate.includes('T') ? isoDate : `${isoDate}T12:00:00`)
  if (!Number.isFinite(date.getTime())) return null
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Parse listed-/created-at strings for sorting (date-only or ISO). */
export function listedTime(value?: string): number {
  if (!value) return 0
  const date = new Date(value.includes('T') ? value : `${value}T12:00:00`)
  return Number.isFinite(date.getTime()) ? date.getTime() : 0
}

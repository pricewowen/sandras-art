// Parse listed or created-at strings into a sortable timestamp.
/** Parse listed-/created-at strings for sorting (date-only or ISO). */
export function listedTime(value?: string): number {
  // Date-only strings get noon local so timezone shifts do not flip the calendar day.
  if (!value) return 0
  const date = new Date(value.includes('T') ? value : `${value}T12:00:00`)
  // Bad dates sort to zero so they sink to the bottom of desk lists.
  return Number.isFinite(date.getTime()) ? date.getTime() : 0
}

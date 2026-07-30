// Parse listed-at or created-at strings into milliseconds for desk and catalog sorts.
// Accepts date-only YYYY-MM-DD or full ISO timestamps from artwork-service, order-service, or commission-service.
export function listedTime(value?: string): number {
  // Missing values sort as zero so blank rows sink in newest-first lists.
  if (!value) return 0
  // Date-only strings get noon local so timezone shifts do not flip the calendar day.
  const date = new Date(value.includes('T') ? value : `${value}T12:00:00`)
  // Bad dates also become zero so they do not jump to the top of desk lists.
  return Number.isFinite(date.getTime()) ? date.getTime() : 0
}

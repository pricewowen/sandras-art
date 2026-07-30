// Filter, sort, and date-range helpers shared by the commission, order, and user desk sidebars.
// Desk lists already hold service DTOs. These helpers never call the gateway again.
import { listedTime } from '@/lib/format'

// One chip in a multi-select status filter panel.
export type AdminListFilterOption<T extends string = string> = {
  // Stored filter value compared against normalized status kinds.
  value: T
  // Label shown on the chip in the sidebar.
  label: string
}

// Newest or oldest by dateCreated on desk sidebars.
export type DeskSort = 'newest' | 'oldest'

// Sort radio options shared by commission and order desks.
export const DESK_SORT_OPTIONS: { value: DeskSort; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
]

// Normalize API timestamps to yyyy-MM-dd so range compares stay calendar-day based.
function dateKey(value?: string): string | null {
  if (!value) return null
  // Date-only strings get noon so timezone shifts do not flip the calendar day.
  const date = new Date(value.includes('T') ? value : `${value}T12:00:00`)
  if (!Number.isFinite(date.getTime())) return null
  // UTC ISO date portion matches HTML date input values used by the pickers.
  return date.toISOString().slice(0, 10)
}

// Inclusive from/to compare on normalized date keys.
export function inDateRange(
  value: string | undefined,
  dateFrom?: string,
  dateTo?: string,
): boolean {
  const key = dateKey(value)
  // Missing or unparseable dates only pass when no range is set.
  if (!key) return !dateFrom && !dateTo
  // String compare works because keys are zero-padded YYYY-MM-DD.
  if (dateFrom && key < dateFrom) return false
  if (dateTo && key > dateTo) return false
  return true
}

// Scan loaded rows so date pickers can clamp to dates that actually exist.
export function collectDeskDateBounds(
  items: { dateCreated?: string }[],
): { min?: string; max?: string } {
  let min: string | undefined
  let max: string | undefined
  for (const item of items) {
    const key = dateKey(item.dateCreated)
    if (!key) continue
    if (!min || key < min) min = key
    if (!max || key > max) max = key
  }
  // Undefined min/max means the list had no usable dateCreated values.
  return { min, max }
}

// Add or remove one value from a multi-select status filter array.
export function toggleValue<T extends string>(values: T[], value: T): T[] {
  // Already selected chips remove on second click. Otherwise append.
  return values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value]
}

// Copy before sort so newest/oldest never mutates the loaded source array.
export function sortDeskItems<T extends { dateCreated?: string }>(
  items: T[],
  sort: DeskSort,
): T[] {
  const newestFirst = sort !== 'oldest'
  return [...items].sort((a, b) => {
    // listedTime returns milliseconds. Positive diff means b is newer than a.
    const diff = listedTime(b.dateCreated) - listedTime(a.dateCreated)
    return newestFirst ? diff : -diff
  })
}

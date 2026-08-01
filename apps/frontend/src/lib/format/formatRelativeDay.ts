// Relative day label used on the admin dashboard and desk lists
// (Today, Yesterday, N days ago, and so on).
// Calendar-day distance from today drives Today / Yesterday / N days ago copy.
// value is usually dateCreated or paidAt from order-service or commission-service.
export function formatRelativeDay(value?: string | null): string {
  if (!value) return 'Date unknown'
  // Date-only strings get noon so timezone shifts do not flip the calendar day.
  const date = new Date(value.includes('T') ? value : `${value}T12:00:00`)
  if (Number.isNaN(date.getTime())) return 'Date unknown'

  // Compare calendar days at local midnight, not raw timestamps.
  const startOfToday = new Date()
  startOfToday.setHours(0, 0, 0, 0)
  const startOfDate = new Date(date)
  startOfDate.setHours(0, 0, 0, 0)

  const dayMs = 24 * 60 * 60 * 1000
  // Positive days means the event is in the past relative to today.
  const days = Math.round((startOfToday.getTime() - startOfDate.getTime()) / dayMs)

  // Future dates fall back to an absolute short date label.
  if (days < 0) {
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  if (days < 30) {
    // Collapse into whole weeks once past a single week.
    const weeks = Math.floor(days / 7)
    return weeks === 1 ? '1 week ago' : `${weeks} weeks ago`
  }

  // Older items show month day year instead of large day counts.
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

import { formatRelativeDay } from '@/lib/formatRelativeDay'

// paidAt comes from order-service or commission-service after Stripe or stub payment.

/** True when payment has been recorded on the order or commission. */
function isPaid(paidAt?: string | null): boolean {
  // Any non-blank paidAt timestamp counts as paid.
  return Boolean(paidAt?.trim())
}

/** Short list label: Paid or Unpaid. */
export function paymentStatusLabel(paidAt?: string | null): 'Paid' | 'Unpaid' {
  // Desk chips and account lists use this short label.
  return isPaid(paidAt) ? 'Paid' : 'Unpaid'
}

/**
 * Activity meta value. Paid rows include the relative day when available.
 * Example: "Paid · 3 days ago" or "Unpaid".
 */
export function paymentActivityValue(paidAt?: string | null): string {
  if (!isPaid(paidAt)) return 'Unpaid'
  // Relative day copy sits after the Paid label when the timestamp parses.
  const when = formatRelativeDay(paidAt!)
  return when ? `Paid · ${when}` : 'Paid'
}

// Order status labels and pip colors for admin and account desks.
// Status strings come from order-service. Desk filters map them to these kinds.
import type { AdminStatusPipKind } from '@/components/admin/AdminStatusPip'

/** Backend statuses: Pending, Preparing, Ready, Completed, Cancelled. */
export type OrderStatusKind =
  | 'pending'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'cancelled'

// Maps each normalized kind to a pip color on admin desk rows.
const PIP: Record<OrderStatusKind, AdminStatusPipKind> = {
  // New orders waiting on studio action.
  pending: 'incomplete',
  // Studio is preparing the piece for pickup or drop-off.
  preparing: 'partial',
  // Ready for the customer to collect or receive.
  ready: 'partial',
  // Finished fulfillment.
  completed: 'complete',
  // Cancelled by studio or customer.
  cancelled: 'cancelled',
}

// Backend status string to one UI kind used by labels and pip color.
export function orderStatusKind(status?: string | null): OrderStatusKind {
  const normalized = status?.trim().toLowerCase() ?? ''

  // Processing is a legacy alias for preparing.
  if (normalized === 'preparing' || normalized === 'processing') return 'preparing'
  // Shipped is a legacy alias for ready (Calgary pickup / drop-off).
  if (normalized === 'ready' || normalized === 'shipped') return 'ready'
  // Delivered is a legacy alias for completed.
  if (normalized === 'completed' || normalized === 'delivered') return 'completed'
  // Accept both cancelled spellings from older rows.
  if (normalized === 'cancelled' || normalized === 'canceled') return 'cancelled'
  // Pending is current. Legacy New and anything unrecognized also land here.
  return 'pending'
}

/** Admin-facing labels for Calgary pickup / drop-off fulfillment. */
export function orderStatusLabel(status?: string | null): string {
  switch (orderStatusKind(status)) {
    case 'preparing':
      return 'Preparing'
    case 'ready':
      return 'Ready'
    case 'completed':
      return 'Completed'
    case 'cancelled':
      return 'Cancelled'
    default:
      return 'Pending'
  }
}

/** Customer-facing labels (same Calgary wording). */
export function customerOrderStatusLabel(status?: string | null): string {
  // Account and admin share the same Calgary pickup / drop-off wording.
  return orderStatusLabel(status)
}

// Pip color for the admin status chip beside the label.
export function orderStatusPip(status?: string | null): AdminStatusPipKind {
  return PIP[orderStatusKind(status)]
}

/** Still needs studio attention (not finished or cancelled). */
export function isOpenOrderStatus(status?: string | null): boolean {
  const kind = orderStatusKind(status)
  return kind === 'pending' || kind === 'preparing' || kind === 'ready'
}

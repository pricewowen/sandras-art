import type { AdminStatusPipKind } from '@/components/admin/AdminStatusPip'

/** Backend statuses: Pending | Preparing | Ready | Completed | Cancelled */
export type OrderStatusKind =
  | 'pending'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'cancelled'

// Maps each normalized kind to a pip color on admin desk rows.
const PIP: Record<OrderStatusKind, AdminStatusPipKind> = {
  pending: 'incomplete',
  preparing: 'partial',
  ready: 'partial',
  completed: 'complete',
  cancelled: 'cancelled',
}

// Backend status string to one UI kind used by labels and pip color.
export function orderStatusKind(status?: string | null): OrderStatusKind {
  const normalized = status?.trim().toLowerCase() ?? ''

  if (normalized === 'preparing' || normalized === 'processing') return 'preparing'
  if (normalized === 'ready' || normalized === 'shipped') return 'ready'
  if (normalized === 'completed' || normalized === 'delivered') return 'completed'
  if (normalized === 'cancelled' || normalized === 'canceled') return 'cancelled'
  // Pending (current) plus legacy New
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
  return orderStatusLabel(status)
}

export function orderStatusPip(status?: string | null): AdminStatusPipKind {
  return PIP[orderStatusKind(status)]
}

/** Still needs studio attention (not finished or cancelled). */
export function isOpenOrderStatus(status?: string | null): boolean {
  const kind = orderStatusKind(status)
  return kind === 'pending' || kind === 'preparing' || kind === 'ready'
}

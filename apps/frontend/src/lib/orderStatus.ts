import type { AdminStatusPipKind } from '@/components/admin/AdminStatusPip'

/** Backend statuses: Pending | Processing | Shipped | Delivered | Cancelled */
export type OrderStatusKind =
  | 'pending'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'

// Maps each normalized kind to a pip color on admin desk rows.
const PIP: Record<OrderStatusKind, AdminStatusPipKind> = {
  pending: 'incomplete',
  processing: 'partial',
  shipped: 'partial',
  delivered: 'complete',
  cancelled: 'cancelled',
}

// Backend status string to one UI kind used by labels and pip color.
export function orderStatusKind(status?: string | null): OrderStatusKind {
  const normalized = status?.trim().toLowerCase() ?? ''

  if (normalized === 'processing') return 'processing'
  if (normalized === 'shipped') return 'shipped'
  if (normalized === 'delivered' || normalized === 'completed') return 'delivered'
  if (normalized === 'cancelled' || normalized === 'canceled') return 'cancelled'
  // Pending (current) plus legacy New
  return 'pending'
}

/** Admin-facing labels: fulfillment actions or settled state. */
export function orderStatusLabel(status?: string | null): string {
  switch (orderStatusKind(status)) {
    case 'processing':
      return 'In progress'
    case 'shipped':
      return 'On the way'
    case 'delivered':
      return 'Completed'
    case 'cancelled':
      return 'Cancelled'
    default:
      return 'Pending'
  }
}

/** Customer-facing labels for Calgary pickup and drop-off orders. */
export function customerOrderStatusLabel(status?: string | null): string {
  switch (orderStatusKind(status)) {
    case 'processing':
      return 'Preparing'
    case 'shipped':
      return 'Ready'
    case 'delivered':
      return 'Completed'
    case 'cancelled':
      return 'Cancelled'
    default:
      return 'Pending'
  }
}

export function orderStatusPip(status?: string | null): AdminStatusPipKind {
  return PIP[orderStatusKind(status)]
}

/** Still needs studio attention (not finished or cancelled). */
export function isOpenOrderStatus(status?: string | null): boolean {
  const kind = orderStatusKind(status)
  return kind === 'pending' || kind === 'processing' || kind === 'shipped'
}

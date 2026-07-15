/** Backend statuses: Pending | Processing | Shipped | Delivered | Cancelled */
export type OrderStatusKind =
  | 'pending'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'

/**
 * Full class strings must stay static (not template-built).
 * Each order status uses its own hue (see globals.css).
 */
const BADGE_CLASS: Record<OrderStatusKind, string> = {
  pending: 'admin-status-badge admin-status-badge--order-pending',
  processing: 'admin-status-badge admin-status-badge--order-processing',
  shipped: 'admin-status-badge admin-status-badge--order-shipped',
  delivered: 'admin-status-badge admin-status-badge--order-delivered',
  cancelled: 'admin-status-badge admin-status-badge--order-cancelled',
}

const BADGE_CLASS_LG: Record<OrderStatusKind, string> = {
  pending: 'admin-status-badge admin-status-badge--lg admin-status-badge--order-pending',
  processing:
    'admin-status-badge admin-status-badge--lg admin-status-badge--order-processing',
  shipped:
    'admin-status-badge admin-status-badge--lg admin-status-badge--order-shipped',
  delivered:
    'admin-status-badge admin-status-badge--lg admin-status-badge--order-delivered',
  cancelled:
    'admin-status-badge admin-status-badge--lg admin-status-badge--order-cancelled',
}

export function orderStatusKind(status?: string | null): OrderStatusKind {
  const normalized = status?.trim().toLowerCase() ?? ''

  if (normalized === 'processing') return 'processing'
  if (normalized === 'shipped') return 'shipped'
  if (normalized === 'delivered' || normalized === 'completed') return 'delivered'
  if (normalized === 'cancelled' || normalized === 'canceled') return 'cancelled'
  // Pending (current) + legacy New
  return 'pending'
}

export function orderStatusLabel(status?: string | null): string {
  switch (orderStatusKind(status)) {
    case 'processing':
      return 'Processing'
    case 'shipped':
      return 'Shipped'
    case 'delivered':
      return 'Delivered'
    case 'cancelled':
      return 'Cancelled'
    default:
      return 'Pending'
  }
}

export function orderStatusBadgeClass(status?: string | null, large = false): string {
  const kind = orderStatusKind(status)
  return large ? BADGE_CLASS_LG[kind] : BADGE_CLASS[kind]
}

/** Still needs studio attention (not finished or cancelled). */
export function isOpenOrderStatus(status?: string | null): boolean {
  const kind = orderStatusKind(status)
  return kind === 'pending' || kind === 'processing' || kind === 'shipped'
}

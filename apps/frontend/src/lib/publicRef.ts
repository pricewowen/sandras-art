// Customer-facing order / request numbers (SO… / SR…).

import type { Commission, ShopOrder } from '@/types'

export function orderPublicPath(order: Pick<ShopOrder, 'id' | 'publicCode'>): string {
  return order.publicCode?.trim() || String(order.id)
}

export function orderNumberLabel(order: Pick<ShopOrder, 'id' | 'publicCode'>): string {
  const code = order.publicCode?.trim()
  return code ? `Order ${code}` : `Order #${order.id}`
}

export function requestPublicPath(
  commission: Pick<Commission, 'id' | 'publicCode'>,
): string {
  return commission.publicCode?.trim() || String(commission.id)
}

export function requestNumberLabel(
  commission: Pick<Commission, 'id' | 'publicCode'>,
): string {
  const code = commission.publicCode?.trim()
  return code ? `Request ${code}` : `Request #${commission.id}`
}

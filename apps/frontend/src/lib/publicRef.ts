// Customer-facing order / request numbers (SO… / SR…).
// publicCode comes from order-service or commission-service. Numeric id is the fallback.

import type { Commission, ShopOrder } from '@/types'

// URL segment prefers publicCode, then falls back to the numeric id.
export function orderPublicPath(order: Pick<ShopOrder, 'id' | 'publicCode'>): string {
  // Account and guest deep links use this segment after /orders/.
  return order.publicCode?.trim() || String(order.id)
}

// Readable order label for desk lists and detail headers.
export function orderNumberLabel(order: Pick<ShopOrder, 'id' | 'publicCode'>): string {
  const code = order.publicCode?.trim()
  // Public codes already include the SO prefix from the service.
  return code ? `Order ${code}` : `Order #${order.id}`
}

// URL segment prefers publicCode, then falls back to the numeric id.
export function requestPublicPath(
  commission: Pick<Commission, 'id' | 'publicCode'>,
): string {
  // Account and guest deep links use this segment after /commissions/.
  return commission.publicCode?.trim() || String(commission.id)
}

// Readable request label for desk lists and detail headers.
export function requestNumberLabel(
  commission: Pick<Commission, 'id' | 'publicCode'>,
): string {
  const code = commission.publicCode?.trim()
  // Public codes already include the SR prefix from the service.
  return code ? `Request ${code}` : `Request #${commission.id}`
}

import type { AdminMetaItem } from '@/components/admin/AdminResourceDetail'
import type { ShopOrder } from '@/types'

/** Meta row only when the value is non-empty after trim. */
export function meta(
  label: string,
  value: string | null | undefined,
  options?: { pre?: boolean },
): AdminMetaItem | null {
  const trimmed = value?.trim()
  if (!trimmed) return null
  return { label, value: trimmed, pre: Boolean(options?.pre) }
}

/** Always show the field so empty customer inputs still appear as Not provided. */
export function field(
  label: string,
  value: string | null | undefined,
  options?: { pre?: boolean },
): AdminMetaItem {
  const trimmed = value?.trim()
  return {
    label,
    value: trimmed || 'Not provided',
    pre: Boolean(options?.pre && trimmed),
  }
}

/** Display title for a shop order piece, stripping wrapping quotes. */
export function pieceTitle(order: ShopOrder): string {
  const title = order.artworkTitle?.trim().replace(/^"|"$/g, '')
  return title || 'Shop piece'
}

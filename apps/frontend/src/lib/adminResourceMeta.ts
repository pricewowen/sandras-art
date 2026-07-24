import type { AdminMetaItem } from '@/components/admin/AdminResourceDetail'
import type { ShopOrder } from '@/types'

/** Meta row only when the value is non-empty after trim. */
export function meta(
  label: string,
  value: string | null | undefined,
  options?: { pre?: boolean },
): AdminMetaItem | null {
  const trimmed = value?.trim()
  // Blank values are omitted so detail panels stay tight.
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
    // Empty becomes Not provided so staff still see the field existed.
    value: trimmed || 'Not provided',
    // pre formatting only applies when there is real content to preserve.
    pre: Boolean(options?.pre && trimmed),
  }
}

/** Display title for a shop order piece, stripping wrapping quotes. */
export function pieceTitle(order: ShopOrder): string {
  // Artwork titles are stored with surrounding quotes in the DB.
  const title = order.artworkTitle?.trim().replace(/^"|"$/g, '')
  return title || 'Shop piece'
}

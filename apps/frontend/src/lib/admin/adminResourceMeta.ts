import type { AdminMetaItem } from '@/components/admin/AdminResourceDetail'
import type { ShopOrder } from '@/types'

// Build AdminMetaItem rows for desk detail panels from order and commission fields.
// Callers filter null meta rows and always show field rows so staff see every key.

/** Meta row only when the value is non-empty after trim. */
export function meta(
  label: string,
  value: string | null | undefined,
  options?: { pre?: boolean },
): AdminMetaItem | null {
  const trimmed = value?.trim()
  // Blank values are omitted so detail panels stay tight.
  if (!trimmed) return null
  // pre keeps whitespace and line breaks for notes-style fields.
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
  // Snapshot on the order row may still include those quotes from artwork-service.
  const title = order.artworkTitle?.trim().replace(/^"|"$/g, '')
  // Fallback keeps cancelled or orphaned orders readable in the desk header.
  return title || 'Shop piece'
}

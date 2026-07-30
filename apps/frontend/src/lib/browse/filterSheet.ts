import { clamp } from '@/lib/ui'

/** Shared mobile filter sheet constants and pure drag helpers. */
// These helpers only move the sheet UI. They do not change filters.
// Filter meaning lives in the catalog URL (browseQuery), then browseApiParams,
// then artwork-service page and facets. Apply still writes the URL as source of truth.

// Match the CSS breakpoint where the filter UI switches to a bottom sheet.
export const MOBILE_QUERY = '(max-width: 899px)'
// Collapsed sheet keeps this many pixels of handle visible above the fold.
export const SHEET_PEEK_HEIGHT = 76

export type FilterSheetDrag = {
  // Pointer id so move and up handlers ignore other fingers.
  pointerId: number
  // Client Y when the pointer went down on the handle.
  startY: number
  // Sheet translateY when the drag began.
  startOffset: number
  // Becomes true after the pointer moves past the click threshold.
  moved: boolean
}

/** Max translateY so the peek handle stays visible when collapsed. */
export function measureSheetMax(
  dialog: HTMLElement,
  handle: HTMLElement | null | undefined,
  peekHeight = SHEET_PEEK_HEIGHT,
): number {
  // Prefer the live handle height. Fall back to SHEET_PEEK_HEIGHT before layout.
  const peek = handle?.offsetHeight ?? peekHeight
  // Full sheet height minus peek equals how far it can slide down when collapsed.
  return Math.max(0, dialog.offsetHeight - peek)
}

/** Clamp sheet offset while dragging. */
export function sheetDragOffset(
  startOffset: number,
  clientY: number,
  startY: number,
  max: number,
): number {
  // Delta from the drag start, clamped between fully open (0) and peek max.
  return clamp(startOffset + (clientY - startY), 0, max)
}

/** True once the pointer moved past the click vs drag threshold. */
export function sheetDragMoved(dy: number, threshold = 4): boolean {
  // Small movements still count as taps on the handle or Apply button.
  return Math.abs(dy) > threshold
}

/** Snap decision after a drag ends: expand if near top or flicked upward. */
export function sheetShouldExpand(current: number, max: number, dy: number): boolean {
  // Near the open half or a quick upward flick expands. Otherwise collapse to peek.
  return current < max * 0.55 || dy < -48
}

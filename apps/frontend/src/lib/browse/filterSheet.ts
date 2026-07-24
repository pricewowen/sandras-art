import { clamp } from '@/lib/clamp'

/** Shared mobile filter sheet constants and pure drag helpers. */

export const MOBILE_QUERY = '(max-width: 899px)'
export const SHEET_PEEK_HEIGHT = 76

export type FilterSheetDrag = {
  pointerId: number
  startY: number
  startOffset: number
  moved: boolean
}

/** Max translateY so the peek handle stays visible when collapsed. */
export function measureSheetMax(
  dialog: HTMLElement,
  handle: HTMLElement | null | undefined,
  peekHeight = SHEET_PEEK_HEIGHT,
): number {
  const peek = handle?.offsetHeight ?? peekHeight
  return Math.max(0, dialog.offsetHeight - peek)
}

/** Clamp sheet offset while dragging. */
export function sheetDragOffset(
  startOffset: number,
  clientY: number,
  startY: number,
  max: number,
): number {
  return clamp(startOffset + (clientY - startY), 0, max)
}

/** True once the pointer moved past the click vs drag threshold. */
export function sheetDragMoved(dy: number, threshold = 4): boolean {
  return Math.abs(dy) > threshold
}

/** Snap decision after a drag ends: expand if near top or flicked upward. */
export function sheetShouldExpand(current: number, max: number, dy: number): boolean {
  return current < max * 0.55 || dy < -48
}

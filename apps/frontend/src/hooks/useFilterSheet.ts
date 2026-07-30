'use client'

// Shared mobile filter sheet state machine for BrowseFiltersSidebar and AdminDeskFiltersSidebar.
// Owns mobile detection, expand/collapse/offset/drag plumbing, scroll lock, and Escape handling.
// Filter draft state and commit logic stay in each caller. This hook only moves the sheet UI.
import {
  MOBILE_QUERY,
  SHEET_PEEK_HEIGHT,
  measureSheetMax,
  sheetDragMoved,
  sheetDragOffset,
  sheetShouldExpand,
  type FilterSheetDrag,
} from '@/lib/browse/filterSheet'
import { acquireBodyScrollLock } from '@/lib/ui'
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type Dispatch,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  type SetStateAction,
} from 'react'

export interface UseFilterSheetOptions {
  // Runs before the sheet opens. Caller clones committed filters into draft state.
  onExpand: () => void
  // Runs before the sheet closes. apply true commits draft, false discards it.
  onCollapse: (apply: boolean) => void
  // Extra values that should trigger the offset re-measure layout effect (e.g. sheet count, draft, filters).
  remeasureDeps: readonly unknown[]
}

export interface UseFilterSheetResult {
  // True when the viewport matches MOBILE_QUERY. Desktop keeps the sidebar inline.
  isMobile: boolean
  // Whether the bottom sheet is open (offset 0) or peeked/collapsed.
  expanded: boolean
  setExpanded: Dispatch<SetStateAction<boolean>>
  // CSS translate distance in px. 0 is fully open, max is fully tucked to peek height.
  sheetOffset: number
  setSheetOffset: Dispatch<SetStateAction<number>>
  // True while a pointer drag is active so layout effects do not fight the finger.
  isDragging: boolean
  // Root sheet element. measureSheet reads its height for max offset.
  dialogRef: RefObject<HTMLDivElement>
  // Grab handle button. Excluded from the sliding panel height math.
  handleRef: RefObject<HTMLButtonElement>
  // How far the mobile sheet can slide before it is fully collapsed.
  measureSheet: () => number
  // Opens the sheet: runs onExpand, then sets expanded/offset.
  expandSheet: () => void
  // Closes the sheet: runs onCollapse(apply), then sets expanded/offset.
  collapseSheet: (apply: boolean) => void
  onHandlePointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => void
  onHandlePointerMove: (event: ReactPointerEvent<HTMLButtonElement>) => void
  onHandlePointerUp: (event: ReactPointerEvent<HTMLButtonElement>) => void
}

/** Mobile bottom sheet state machine shared by the catalog and admin desk filter sidebars. */
export function useFilterSheet({
  onExpand,
  onCollapse,
  remeasureDeps,
}: UseFilterSheetOptions): UseFilterSheetResult {
  // Starts false, then matchMedia syncs on mount so SSR and first paint stay desktop-safe.
  const [isMobile, setIsMobile] = useState(false)
  const [expanded, setExpanded] = useState(false)
  // Large initial offset hides the sheet until the first measureSheet run.
  const [sheetOffset, setSheetOffset] = useState(800)
  const [isDragging, setIsDragging] = useState(false)
  const dialogRef = useRef<HTMLDivElement>(null)
  const handleRef = useRef<HTMLButtonElement>(null)
  // Last measured max translate. Used when dialog is briefly unmounted mid-drag.
  const maxOffsetRef = useRef(400)
  // Active pointer drag snapshot, or null when idle.
  const dragRef = useRef<FilterSheetDrag | null>(null)

  // Latest callbacks so the Escape listener below can stay mounted only while expanded.
  const onExpandRef = useRef(onExpand)
  const onCollapseRef = useRef(onCollapse)
  useEffect(() => {
    onExpandRef.current = onExpand
    onCollapseRef.current = onCollapse
  }, [onExpand, onCollapse])

  // Measure max collapse distance from dialog height minus peek, then cache it.
  function measureSheet() {
    const dialog = dialogRef.current
    if (!dialog) return maxOffsetRef.current
    const nextMax = measureSheetMax(dialog, handleRef.current, SHEET_PEEK_HEIGHT)
    maxOffsetRef.current = nextMax
    return nextMax
  }

  // Caller seeds draft filters in onExpand, then we open to offset 0.
  function expandSheet() {
    onExpandRef.current()
    setExpanded(true)
    setSheetOffset(0)
  }

  // apply true means commit draft via the caller. false means discard and restore committed filters.
  function collapseSheet(apply: boolean) {
    onCollapseRef.current(apply)
    setExpanded(false)
    setSheetOffset(measureSheet())
  }

  useEffect(() => {
    // Follow the shared mobile breakpoint used by browse and admin desk CSS.
    const media = window.matchMedia(MOBILE_QUERY)
    const sync = () => setIsMobile(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    // Lock body scroll while the sheet is open so the page behind does not scroll.
    if (!expanded) return
    return acquireBodyScrollLock()
  }, [expanded])

  useLayoutEffect(() => {
    // Desktop path skips offset math. Inline sidebar does not use translateY.
    if (!isMobile) return
    const max = measureSheet()
    // Collapsed and not dragging: park at full tuck (peek only).
    if (!expanded && !isDragging) setSheetOffset(max)
    // Expanded and not dragging: snap open. Skip while dragging so the finger owns offset.
    if (expanded && !isDragging) setSheetOffset(0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobile, expanded, isDragging, ...remeasureDeps])

  useEffect(() => {
    // Escape discards draft (apply false) the same way as a cancel tap.
    if (!expanded) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      collapseSheet(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expanded])

  // Start drag on the mobile sheet grab handle.
  function onHandlePointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
    // Ignore non-primary buttons (right click, etc.).
    if (event.button !== 0) return
    const max = measureSheet()
    dragRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      // Drag starts from open (0) or collapsed (max), matching current visual state.
      startOffset: expanded ? 0 : max,
      moved: false,
    }
    // Capture so move/up keep firing even if the pointer leaves the handle.
    event.currentTarget.setPointerCapture(event.pointerId)
    setIsDragging(true)
  }

  function onHandlePointerMove(event: ReactPointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const max = maxOffsetRef.current
    const dy = event.clientY - drag.startY
    // Mark moved once dy clears the small threshold so taps do not count as drags.
    if (sheetDragMoved(dy)) drag.moved = true
    // Live translate follows the finger, clamped between 0 and max.
    setSheetOffset(sheetDragOffset(drag.startOffset, event.clientY, drag.startY, max))
  }

  function onHandlePointerUp(event: ReactPointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const max = maxOffsetRef.current
    const dy = event.clientY - drag.startY
    const current = sheetDragOffset(drag.startOffset, event.clientY, drag.startY, max)
    const moved = drag.moved
    dragRef.current = null
    setIsDragging(false)

    // Tap with no drag: toggle open/closed. Collapse discards draft.
    if (!moved) {
      if (expanded) collapseSheet(false)
      else expandSheet()
      return
    }

    // Drag end: velocity/position decide expand vs tuck via shared helpers.
    if (sheetShouldExpand(current, max, dy)) {
      if (!expanded) expandSheet()
      else setSheetOffset(0)
    } else if (expanded) {
      // Was open, user dragged down past the threshold. Discard draft and tuck.
      collapseSheet(false)
    } else {
      // Was collapsed, drag did not cross expand threshold. Snap back to peek.
      setSheetOffset(max)
    }
  }

  return {
    isMobile,
    expanded,
    setExpanded,
    sheetOffset,
    setSheetOffset,
    isDragging,
    dialogRef,
    handleRef,
    measureSheet,
    expandSheet,
    collapseSheet,
    onHandlePointerDown,
    onHandlePointerMove,
    onHandlePointerUp,
  }
}

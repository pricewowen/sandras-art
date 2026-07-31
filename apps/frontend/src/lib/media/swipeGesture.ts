import type { MutableRefObject, PointerEvent as ReactPointerEvent } from 'react'

// Gallery and lightbox swipe helpers. Touch and pen only so desktop clicks stay normal.

// Not exported: only used internally by the gesture handlers below.
/** Horizontal swipe must beat this distance before changing the active image. */
const SWIPE_THRESHOLD_PX = 48
/** Movement below this still counts as a tap (open lightbox / toggle zoom). */
const TAP_SLOP_PX = 12

type Point = { x: number; y: number }

// Live pointer tracking stored in a ref so React re-renders are not needed mid-drag.
export type SwipeGesture = {
  pointerId: number
  start: Point
  // True once the finger moved past the tap slop.
  moved: boolean
}

/** Start a touch swipe. Mouse is ignored so desktop keeps click handlers. */
export function beginSwipeGesture(
  event: ReactPointerEvent<HTMLElement>,
  gestureRef: MutableRefObject<SwipeGesture | null>,
  enabled: boolean,
) {
  // Disabled galleries skip capture so nested buttons still receive clicks.
  if (!enabled) return
  // Buttons inside the gallery keep their own click handlers.
  if ((event.target as HTMLElement).closest('button')) return
  // Mouse path uses click and drag elsewhere. Swipes are touch and pen only.
  if (event.pointerType === 'mouse') return

  try {
    // Capture keeps move and end events on this element until release.
    event.currentTarget.setPointerCapture(event.pointerId)
  } catch {
    // Some browsers reject capture on non-primary pointers.
  }

  gestureRef.current = {
    pointerId: event.pointerId,
    start: { x: event.clientX, y: event.clientY },
    moved: false,
  }
}

// Track whether the finger left the tap slop while the pointer is down.
export function moveSwipeGesture(
  event: ReactPointerEvent<HTMLElement>,
  gestureRef: MutableRefObject<SwipeGesture | null>,
) {
  const gesture = gestureRef.current
  // Ignore other pointers when multi-touch is active.
  if (!gesture || gesture.pointerId !== event.pointerId) return
  if (Math.hypot(event.clientX - gesture.start.x, event.clientY - gesture.start.y) > TAP_SLOP_PX) {
    // Past slop means this was a drag, not a clean tap.
    gesture.moved = true
  }
}

// Decide swipe, tap suppress, or no-op when the pointer lifts.
export function endSwipeGesture(
  event: ReactPointerEvent<HTMLElement>,
  gestureRef: MutableRefObject<SwipeGesture | null>,
  options: {
    canSwipe: boolean
    suppressClickRef: MutableRefObject<boolean>
    onSwipe: (delta: 1 | -1) => void
  },
) {
  const gesture = gestureRef.current
  if (!gesture || gesture.pointerId !== event.pointerId) return
  // Clear first so a late move cannot reuse this gesture.
  gestureRef.current = null

  if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
    try {
      event.currentTarget.releasePointerCapture(event.pointerId)
    } catch {
      // Already released.
    }
  }

  const dx = event.clientX - gesture.start.x
  const dy = event.clientY - gesture.start.y

  // Prefer horizontal swipes. Left swipe goes to the next image.
  if (options.canSwipe && Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
    // Block the synthetic click that often follows a touch swipe.
    options.suppressClickRef.current = true
    // Negative dx (swipe left) becomes +1 next. Positive dx becomes -1 previous.
    options.onSwipe(dx < 0 ? 1 : -1)
    return
  }

  if (gesture.moved) {
    // Drag without a commit still suppresses the following click.
    options.suppressClickRef.current = true
  }
}

// Pointer cancel clears capture and drops the in-flight gesture.
export function cancelSwipeGesture(
  event: ReactPointerEvent<HTMLElement>,
  gestureRef: MutableRefObject<SwipeGesture | null>,
) {
  if (gestureRef.current?.pointerId !== event.pointerId) return
  gestureRef.current = null
  if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
    try {
      event.currentTarget.releasePointerCapture(event.pointerId)
    } catch {
      // Already released.
    }
  }
}

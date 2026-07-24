import type { MutableRefObject, PointerEvent as ReactPointerEvent } from 'react'

/** Horizontal swipe must beat this distance before changing the active image. */
export const SWIPE_THRESHOLD_PX = 48
/** Movement below this still counts as a tap (open lightbox / toggle zoom). */
export const TAP_SLOP_PX = 12

type Point = { x: number; y: number }

export type SwipeGesture = {
  pointerId: number
  start: Point
  moved: boolean
}

/** Start a touch swipe. Mouse is ignored so desktop keeps click handlers. */
export function beginSwipeGesture(
  event: ReactPointerEvent<HTMLElement>,
  gestureRef: MutableRefObject<SwipeGesture | null>,
  enabled: boolean,
) {
  if (!enabled) return
  if ((event.target as HTMLElement).closest('button')) return
  if (event.pointerType === 'mouse') return

  try {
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

export function moveSwipeGesture(
  event: ReactPointerEvent<HTMLElement>,
  gestureRef: MutableRefObject<SwipeGesture | null>,
) {
  const gesture = gestureRef.current
  if (!gesture || gesture.pointerId !== event.pointerId) return
  if (Math.hypot(event.clientX - gesture.start.x, event.clientY - gesture.start.y) > TAP_SLOP_PX) {
    gesture.moved = true
  }
}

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
    options.suppressClickRef.current = true
    options.onSwipe(dx < 0 ? 1 : -1)
    return
  }

  if (gesture.moved) {
    // Drag without a commit still suppresses the following click.
    options.suppressClickRef.current = true
  }
}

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

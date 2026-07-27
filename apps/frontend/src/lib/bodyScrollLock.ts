/**
 * Nested overlay scroll lock. Acquire and release so closing one overlay
 * (menu, auth, gallery, filter sheet) does not unlock while another is open.
 * Client-only. No API hop. Keeps the page behind modals from scrolling.
 */
// How many open overlays currently hold the body scroll lock.
let lockCount = 0

// Increment lock count and hide body scroll. Returns a release function.
export function acquireBodyScrollLock(): () => void {
  // SSR and tests without a document get a no-op release.
  if (typeof document === 'undefined') return () => {}

  lockCount += 1
  // First acquirer hides overflow. Later ones only bump the count.
  if (lockCount === 1) {
    document.body.style.overflow = 'hidden'
  }

  let released = false
  return () => {
    // Idempotent so double-cleanup from effects does not underflow the count.
    if (released) return
    released = true
    lockCount = Math.max(0, lockCount - 1)
    // Restore scroll only when the last overlay has released.
    if (lockCount === 0) {
      document.body.style.overflow = ''
    }
  }
}

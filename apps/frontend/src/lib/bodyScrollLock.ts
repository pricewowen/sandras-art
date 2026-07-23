/**
 * Nested overlay scroll lock. Acquire and release so closing one overlay
 * (menu, auth, gallery, filter sheet) does not unlock while another is open.
 */
let lockCount = 0

// Increment lock count and hide body scroll. Returns a release function.
export function acquireBodyScrollLock(): () => void {
  if (typeof document === 'undefined') return () => {}

  lockCount += 1
  if (lockCount === 1) {
    document.body.style.overflow = 'hidden'
  }

  let released = false
  return () => {
    if (released) return
    released = true
    lockCount = Math.max(0, lockCount - 1)
    if (lockCount === 0) {
      document.body.style.overflow = ''
    }
  }
}

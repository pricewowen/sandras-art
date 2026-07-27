/** Smooth-scroll an element so it sits just under the sticky site header. */
// Runs after pagination or filter changes so new cards are not hidden under the header.
function scrollResultsUnderHeader(el: HTMLElement) {
  // Measure the sticky header when present so results are not hidden under it.
  const header = document.querySelector('.site-header')
  const headerHeight =
    header instanceof HTMLElement ? header.getBoundingClientRect().height : 0
  // Sixteen pixels of breathing room below the sticky header.
  const top = window.scrollY + el.getBoundingClientRect().top - headerHeight - 16
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
}

/**
 * Double-rAF so layout settles after pagination re-render, then scroll.
 * Returns a cancel function for the pending frames.
 */
export function scheduleScrollResultsUnderHeader(el: HTMLElement | null): () => void {
  // Missing element yields a no-op cancel so callers can always clean up.
  if (!el) return () => {}

  // Wait two frames so the new page of cards has painted before measuring scroll offset.
  let cancelled = false
  const frame = window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      if (cancelled) return
      scrollResultsUnderHeader(el)
    })
  })

  return () => {
    // Cancel only the outer frame. Inner work checks the cancelled flag.
    cancelled = true
    window.cancelAnimationFrame(frame)
  }
}

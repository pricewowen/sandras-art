const STORAGE_KEY = 'sandra-catalog-scroll'

// Session storage scroll restore when returning from artwork detail via browser Back.
type SavedScroll = {
  // pathname plus search string identifies one filtered catalog view.
  href: string
  y: number
}

function listingHref(pathname: string, searchKey: string) {
  return `${pathname}${searchKey ? `?${searchKey}` : ''}`
}

/** Remember scroll before opening an artwork detail from a catalog grid. */
export function rememberCatalogScroll(pathname: string, searchKey: string) {
  if (typeof window === 'undefined') return
  const payload: SavedScroll = {
    href: listingHref(pathname, searchKey),
    y: window.scrollY,
  }
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch {
    // Private mode or quota errors are ignored.
  }
}

/**
 * Restore scroll when returning to the same catalog URL (typically browser Back).
 * Returns true when a restore was scheduled.
 */
export function restoreCatalogScroll(pathname: string, searchKey: string): boolean {
  if (typeof window === 'undefined') return false

  let raw: string | null = null
  try {
    raw = sessionStorage.getItem(STORAGE_KEY)
  } catch {
    return false
  }
  if (!raw) return false

  try {
    const saved = JSON.parse(raw) as SavedScroll
    const current = listingHref(pathname, searchKey)
    if (saved.href !== current || !Number.isFinite(saved.y)) {
      return false
    }
    sessionStorage.removeItem(STORAGE_KEY)
    const y = Math.max(0, saved.y)
    // Double rAF waits for the grid to paint before scrolling.
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: y, left: 0, behavior: 'auto' })
      })
    })
    return true
  } catch {
    try {
      sessionStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
    return false
  }
}

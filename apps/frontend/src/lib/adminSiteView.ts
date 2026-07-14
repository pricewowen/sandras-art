/** Client-only UI chrome switch for admins browsing the public site.
 * Does not change JWT role or unlock customer APIs — /admin stays token-gated.
 */
export const ADMIN_SITE_VIEW_STORAGE_KEY = 'sandra-admin-site-view'
export const ADMIN_SITE_VIEW_EVENT = 'admin-site-view-change'
export const ADMIN_SITE_VIEW_CUSTOMER = 'customer'

export function readAdminViewingAsCustomer(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return sessionStorage.getItem(ADMIN_SITE_VIEW_STORAGE_KEY) === ADMIN_SITE_VIEW_CUSTOMER
  } catch {
    return false
  }
}

export function writeAdminViewingAsCustomer(enabled: boolean): void {
  if (typeof window === 'undefined') return
  try {
    if (enabled) {
      sessionStorage.setItem(ADMIN_SITE_VIEW_STORAGE_KEY, ADMIN_SITE_VIEW_CUSTOMER)
    } else {
      sessionStorage.removeItem(ADMIN_SITE_VIEW_STORAGE_KEY)
    }
  } catch {
    /* ignore quota / private mode */
  }
  window.dispatchEvent(new Event(ADMIN_SITE_VIEW_EVENT))
}

export function clearAdminSiteView(): void {
  writeAdminViewingAsCustomer(false)
}

export function isAdminAppPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/')
}

import type { Page } from '@playwright/test'

import { adminSignIn } from './auth'

/**
 * Soft-delete an artwork through the same-origin BFF so Origin and the jwt cookie
 * satisfy CSRF and auth. page.evaluate(fetch) keeps the browser cookie jar in play.
 * Re-logs in once if AuthGate cleared the session mid-test (401/403).
 */
export async function deleteArtworkViaBrowser(
  page: Page,
  artworkId: string,
): Promise<number> {
  const deleteOnce = async () =>
    page.evaluate(async (id) => {
      const res = await fetch(`/api/v1/artworks/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      return res.status
    }, artworkId)

  let status = await deleteOnce()
  if (status === 401 || status === 403) {
    // Session drop is rare but leaves orphan rows in prod when cleanup is skipped.
    await adminSignIn(page, { rememberMe: true })
    status = await deleteOnce()
  }
  return status
}

// Artwork catalog reads and admin artwork mutations. All hops go through the gateway (BASE).
import type { ApiArtwork, ApiResponse, ArtworkListing, PagedResponse, ShopStatus } from '@/types'
import { getJwtToken } from '@/lib/auth'
import { normalizePersonName } from '@/lib/validation/name'
import { invalidateArtworkCatalogs } from '@/lib/search/catalog'
import { BASE, apiFetch, readJson, throwIfAuthFailed, throwIfTimedOut } from './http'

// UI labels map to the slug values artwork-service expects on the query string.
const CATEGORY_PARAM: Record<string, string> = {
  'Wall Art': 'wall-art',
  'Tables': 'table',
}

// Returns null when artwork-service is down so pages show retry UI instead of an error page.
export async function getArtworks(
  category?: string,
  page: number = 0,
  size: number = 9,
  listing?: ArtworkListing,
  shopStatus?: ShopStatus
): Promise<ApiResponse<PagedResponse<ApiArtwork>> | null> {
  const params = new URLSearchParams()

  // UI filter chips use display labels. Gateway expects slug query params.
  if (category && category !== 'All') {
    const param = CATEGORY_PARAM[category] ?? category.toLowerCase()
    params.append('category', param)
  }

  if (listing) {
    params.append('listing', listing)
  }

  if (shopStatus) {
    params.append('shopStatus', shopStatus)
  }

  // Zero-based page index and page size match Spring-style paging on artwork-service.
  params.append('page', page.toString())
  params.append('size', size.toString())

  // Public read. No jwt cookie sent. Gateway routes to artwork-service.
  const res = await apiFetch(`${BASE}/artworks?${params.toString()}`, {
    cache: 'no-store',
    // Session lives in a first-party cookie. Bearer header is used for admin writes instead.
    credentials: 'omit',
    mode: 'cors',
  })

  // Soft-fail: null means unavailable or a bad payload, never throw on reads.
  if (!res.ok) return null

  // ApiResponse wraps the paged DTO from types/index.ts. Pages map rows to UiArtwork separately.
  const json = await readJson<ApiResponse<PagedResponse<ApiArtwork>>>(res)
  if (!json?.data?.items) return null
  return json
}

// Missing artwork returns null so detail pages show not-found copy.
// Gateway or network failure throws so detail pages show retry copy instead of a false 404.
export async function getArtworkById(id: string): Promise<ApiArtwork | null> {
  const res = await apiFetch(`${BASE}/artworks/${encodeURIComponent(id)}`, {
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })

  // Sold, archived, or unknown id. ArtworkListingDetailPage treats null as piece not found.
  if (res.status === 404) return null
  // 5xx, timeout, or gateway down. Caller catch block shows could not load this piece.
  if (!res.ok) {
    throw new Error('This piece could not be loaded. Try again.')
  }

  const json = await readJson<ApiResponse<ApiArtwork>>(res)
  // Empty data envelope is treated like missing artwork, not a transport error.
  if (!json?.data) return null
  return json.data
}

// Keeps gateway error text looking like a finished sentence in the admin form.
function asFormErrorMessage(message: string): string {
  const trimmed = message.trim()
  if (!trimmed) return trimmed
  // Trailing punctuation is left alone so we do not double the period.
  return /[.!?)]$/.test(trimmed) ? trimmed : `${trimmed}.`
}

// Prefer the API message when present so the form can show a concrete reason.
async function artworkMutationError(res: Response, fallback: string): Promise<Error> {
  // 401 means expired or missing jwt. 403 means wrong role. 408 is a softFetch hang.
  if (res.status === 401) return new Error('Unauthorized')
  if (res.status === 403) return new Error('You do not have permission to do that.')
  if (res.status === 408) return new Error('Request timed out. Try again.')
  try {
    const json = (await res.json()) as { message?: string }
    if (json.message?.trim()) return new Error(asFormErrorMessage(json.message))
  } catch {
    // Ignore non-JSON bodies from a down or misbehaving gateway.
  }
  return new Error(asFormErrorMessage(fallback))
}

// Multipart create then drop in-memory catalogs so shop and portfolio refetch fresh rows.
export async function createArtwork(
  token: string,
  formData: FormData
): Promise<ApiResponse<ApiArtwork>> {
  // token comes from getJwtToken(). Gateway checks role before artwork-service accepts the upload.
  const res = await apiFetch(`${BASE}/artworks`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  if (!res.ok) throw await artworkMutationError(res, 'Artwork could not be created. Try again.')
  invalidateArtworkCatalogs()
  const json = await readJson<ApiResponse<ApiArtwork>>(res)
  if (!json) throw new Error('Artwork could not be created. Try again.')
  return json
}

// Same multipart path as create. Cache invalidate keeps browse lists in sync.
export async function updateArtwork(
  token: string,
  id: string | number,
  formData: FormData
): Promise<ApiResponse<ApiArtwork>> {
  // PUT returns the updated API ApiArtwork DTO. Admin forms map it back to UI state if needed.
  const res = await apiFetch(`${BASE}/artworks/${encodeURIComponent(String(id))}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  if (!res.ok) throw await artworkMutationError(res, 'Artwork could not be updated. Try again.')
  invalidateArtworkCatalogs()
  const json = await readJson<ApiResponse<ApiArtwork>>(res)
  if (!json) throw new Error('Artwork could not be updated. Try again.')
  return json
}

// Soft-delete hides the piece from catalogs. Past orders still keep their title snapshot.
export async function deleteArtwork(
  token: string,
  id: string | number,
): Promise<void> {
  // Bearer then gateway then artwork-service marks the row deleted without removing order history.
  const res = await apiFetch(`${BASE}/artworks/${encodeURIComponent(String(id))}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  if (!res.ok) throw await artworkMutationError(res, 'Artwork could not be deleted. Try again.')
  // Drop in-memory catalogs so shop and portfolio refetch without the deleted row.
  invalidateArtworkCatalogs()
}

// Returned after gateway creates a Stripe session or stub payment for a shop piece.
type ArtworkCheckoutResult = {
  success: boolean
  // Browser redirects here when Stripe is configured on the gateway.
  checkoutUrl?: string | null
  message?: string | null
}

// Buyer fields from the shop checkout form before they go to the gateway JSON body.
type ArtworkCheckoutBuyer = {
  customerEmail: string
  firstName: string
  lastName: string
  phone?: string
}

// Pickup or dropoff choice from the same form. Dropoff needs address lines.
type ArtworkCheckoutFulfillment = {
  fulfillmentMethod: 'pickup' | 'dropoff'
  addressLine1?: string
  addressLine2?: string
  fulfillmentNotes?: string
}

// Public shop checkout. UI form then validation then this body then gateway then artwork-service then Stripe.
export async function checkoutArtwork(
  artworkId: string | number,
  buyer: ArtworkCheckoutBuyer,
  fulfillment?: ArtworkCheckoutFulfillment | null,
): Promise<ArtworkCheckoutResult> {
  // Trimmed strings become the JSON body the controller expects.
  const body: Record<string, string> = {
    customerEmail: buyer.customerEmail.trim(),
    firstName: normalizePersonName(buyer.firstName),
    lastName: normalizePersonName(buyer.lastName),
  }
  if (buyer.phone?.trim()) body.phone = buyer.phone.trim()
  if (fulfillment?.fulfillmentMethod) {
    body.fulfillmentMethod = fulfillment.fulfillmentMethod
    if (fulfillment.addressLine1?.trim()) body.addressLine1 = fulfillment.addressLine1.trim()
    if (fulfillment.addressLine2?.trim()) body.addressLine2 = fulfillment.addressLine2.trim()
    if (fulfillment.fulfillmentNotes?.trim()) {
      body.fulfillmentNotes = fulfillment.fulfillmentNotes.trim()
    }
  }

  // Guests omit auth. Customers and staff send Bearer so the service can reject admin roles.
  const token = getJwtToken()
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`

  // POST goes to gateway :8082, then artwork-service starts Stripe checkout.
  // On success the browser assigns checkoutUrl. Paid webhook later creates the shop order.
  const res = await apiFetch(
    `${BASE}/artworks/${encodeURIComponent(String(artworkId))}/checkout`,
    {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      credentials: 'omit',
      mode: 'cors',
    },
  )
  const json = await readJson<ApiResponse<ArtworkCheckoutResult>>(res)
  throwIfTimedOut(res, json)
  // Signed-in buyers map 401 to the shared Unauthorized signal for session clear.
  if (token && res.status === 401) throw new Error('Unauthorized')
  if (!res.ok) {
    // Prefer the gateway message, then map common status codes to shop-friendly copy.
    throw new Error(
      json?.message?.trim() ||
        (res.status === 403
          ? 'Staff accounts cannot place shop orders. Use a customer account.'
          : res.status === 409
            ? 'This piece is not available for purchase.'
            : 'Checkout could not start. Try again.'),
    )
  }
  if (!json?.data) {
    throw new Error(json?.message?.trim() || 'Checkout could not start. Try again.')
  }
  // Caller typically window.location.assigns checkoutUrl when present.
  return json.data
}

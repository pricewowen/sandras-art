// Artwork catalog reads and admin artwork mutations. All hops go through the gateway (BASE).
// Browser BASE is same-origin BFF /api/v1. RSC BASE is gateway :8082/api/v1.
import { sanitizeApiMessage } from '@/lib/errors/userFacingMessage'
import type { ApiArtwork, ApiResponse, ArtworkListing, PagedResponse } from '@/types'
import {
  artworkFacetsSearchParams,
  artworkListSearchParams,
  normalizeFacetCounts,
  type ArtworkFacets,
  type ArtworkListQuery,
} from '@/lib/browse/browseApiParams'
import type { BrowseFilters } from '@/lib/browse/browseQuery'
import { normalizePersonName } from '@/lib/validation/name'
import { invalidateArtworkCatalogs } from '@/lib/search/catalog'
import { BASE, apiFetch, readJson, throwIfAuthFailed, throwIfTimedOut } from './http'

// Re-export browse query types so pages can import facets helpers from @/lib/api.
export type { ArtworkFacets, ArtworkListQuery }

// Server-filtered list from artwork-service (query params, not a full-catalog client filter).
// Returns null when artwork-service is down so pages show retry UI instead of an error page.
export async function getArtworks(
  options: ArtworkListQuery = {},
): Promise<ApiResponse<PagedResponse<ApiArtwork>> | null> {
  // Builds page, size, listing, q, and facet filters for the gateway query string.
  const params = artworkListSearchParams(options)

  // Public read. BFF forwards to artwork-service without requiring a session.
  const res = await apiFetch(`${BASE}/artworks?${params.toString()}`, {
    cache: 'no-store',
  })

  // Soft-fail: null means unavailable or a bad payload, never throw on list reads.
  if (!res.ok) return null

  // ApiResponse wraps the paged DTO from types/index.ts. Pages map rows to UiArtwork separately.
  const json = await readJson<ApiResponse<PagedResponse<ApiArtwork>>>(res)
  if (!json?.data?.items) return null
  return json
}

// Raw facets payload before normalizeFacetCounts and number coercion.
type ApiArtworkFacets = {
  priceMin?: number | string | null
  priceMax?: number | string | null
  dateMin?: string | null
  dateMax?: string | null
  totalMatches?: number
  categoryCounts?: Record<string, number> | null
  mediumCounts?: Record<string, number> | null
  styleCounts?: Record<string, number> | null
  statusCounts?: Record<string, number> | null
}

// Gateway may send price bounds as strings. Non-finite values become null for the sidebar.
function toFiniteNumber(value: number | string | null | undefined): number | null {
  if (value == null) return null
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) ? n : null
}

// Sidebar bounds and chip counts for the current browse URL (or draft filters).
// Soft-fail null when artwork-service is down, same pattern as getArtworks.
export async function getArtworkFacets(
  listing: ArtworkListing,
  filters?: BrowseFilters,
): Promise<ArtworkFacets | null> {
  const params = artworkFacetsSearchParams(listing, filters)
  const res = await apiFetch(`${BASE}/artworks/facets?${params.toString()}`, {
    cache: 'no-store',
  })
  if (!res.ok) return null

  const json = await readJson<ApiResponse<ApiArtworkFacets>>(res)
  const data = json?.data
  if (!data) return null

  // Slug keys become display labels inside normalizeFacetCounts.
  const counts = normalizeFacetCounts(data)
  const priceMin = toFiniteNumber(data.priceMin)
  const priceMax = toFiniteNumber(data.priceMax)

  return {
    priceMin,
    priceMax,
    dateMin: data.dateMin ?? undefined,
    dateMax: data.dateMax ?? undefined,
    totalMatches: Number.isFinite(data.totalMatches) ? Number(data.totalMatches) : 0,
    ...counts,
  }
}

// Header typeahead. Soft-fail empty list when gateway or artwork-service is down.
export async function searchArtworks(
  q: string,
  limit: number = 10,
): Promise<ApiArtwork[] | null> {
  const trimmed = q.trim()
  // Empty query short-circuits. Callers treat [] as no matches, null as unavailable.
  if (!trimmed) return []

  const params = new URLSearchParams()
  params.set('q', trimmed)
  // Clamp to 1..20 so a bad caller cannot request a huge payload.
  params.set('limit', String(Math.max(1, Math.min(limit, 20))))

  const res = await apiFetch(`${BASE}/artworks/search?${params.toString()}`, {
    cache: 'no-store',
  })
  if (!res.ok) return null

  const json = await readJson<ApiResponse<ApiArtwork[]>>(res)
  if (!json || !Array.isArray(json.data)) return null
  return json.data
}

// Missing artwork returns null so detail pages show not-found copy.
// Gateway or network failure throws so detail pages show retry copy instead of a false 404.
export async function getArtworkById(id: string): Promise<ApiArtwork | null> {
  const res = await apiFetch(`${BASE}/artworks/${encodeURIComponent(id)}`, {
    cache: 'no-store',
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
function asFormErrorMessage(message: string, fallback: string): string {
  const trimmed = sanitizeApiMessage(message, fallback)
  if (!trimmed) return fallback
  // Trailing punctuation is left alone so we do not double the period.
  return /[.!?)]$/.test(trimmed) ? trimmed : `${trimmed}.`
}

// Prefer a sanitized API message when present so the form can show a concrete reason.
async function artworkMutationError(res: Response, fallback: string): Promise<Error> {
  // 401 means expired or missing session. 403 means wrong role. 408 is a softFetch hang.
  if (res.status === 401) return new Error('Unauthorized')
  if (res.status === 403) return new Error('You do not have permission to do that.')
  if (res.status === 408) return new Error('Request timed out. Try again.')
  try {
    const json = (await res.json()) as { message?: string }
    if (json.message?.trim()) return new Error(asFormErrorMessage(json.message, fallback))
  } catch {
    // Ignore non-JSON bodies from a down or misbehaving gateway.
  }
  return new Error(asFormErrorMessage(fallback, fallback))
}

// Multipart create then drop in-memory catalogs so shop and portfolio refetch fresh rows.
export async function createArtwork(
  formData: FormData
): Promise<ApiResponse<ApiArtwork>> {
  // BFF reads HttpOnly jwt cookie and forwards Bearer to artwork-service. Browser never sets Bearer.
  const res = await apiFetch(`${BASE}/artworks`, {
    method: 'POST',
    body: formData,
  })
  throwIfAuthFailed(res)
  if (!res.ok) throw await artworkMutationError(res, 'Artwork could not be created. Try again.')
  // Drop search and strip caches so browse pages refetch after the new row lands in DB.
  invalidateArtworkCatalogs()
  const json = await readJson<ApiResponse<ApiArtwork>>(res)
  if (!json) throw new Error('Artwork could not be created. Try again.')
  return json
}

// Same multipart path as create. Cache invalidate keeps browse lists in sync.
export async function updateArtwork(
  id: string | number,
  formData: FormData
): Promise<ApiResponse<ApiArtwork>> {
  // PUT returns the updated API ApiArtwork DTO. Admin forms map it back to UI state if needed.
  const res = await apiFetch(`${BASE}/artworks/${encodeURIComponent(String(id))}`, {
    method: 'PUT',
    body: formData,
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
  id: string | number,
): Promise<void> {
  // BFF forwards session then gateway then artwork-service marks the row deleted without removing order history.
  const res = await apiFetch(`${BASE}/artworks/${encodeURIComponent(String(id))}`, {
    method: 'DELETE',
  })
  throwIfAuthFailed(res)
  if (!res.ok) throw await artworkMutationError(res, 'Artwork could not be deleted. Try again.')
  // Drop in-memory catalogs so shop and portfolio refetch without the deleted row.
  invalidateArtworkCatalogs()
}

// Used materials/styles linked to at least one non-deleted artwork (admin pickers).
export async function getArtworkTaxonomy(): Promise<{
  categories: string[]
  materials: string[]
  styles: string[]
} | null> {
  const res = await apiFetch(`${BASE}/artworks/taxonomy`, { cache: 'no-store' })
  if (!res.ok) return null
  const json = await readJson<
    ApiResponse<{
      categories?: string[] | null
      materials?: string[] | null
      styles?: string[] | null
    }>
  >(res)
  if (!json?.data) return null
  return {
    categories: Array.isArray(json.data.categories) ? json.data.categories : [],
    materials: Array.isArray(json.data.materials) ? json.data.materials : [],
    styles: Array.isArray(json.data.styles) ? json.data.styles : [],
  }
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

  // POST goes to gateway :8082, then artwork-service starts Stripe checkout.
  // On success the browser assigns checkoutUrl. Paid webhook later creates the shop order.
  const res = await apiFetch(
    `${BASE}/artworks/${encodeURIComponent(String(artworkId))}/checkout`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
  )
  const json = await readJson<ApiResponse<ArtworkCheckoutResult>>(res)
  throwIfTimedOut(res, json)
  if (res.status === 401) throw new Error('Unauthorized')
  if (!res.ok) {
    // Prefer a sanitized gateway message, then map common status codes to shop-friendly copy.
    const fallback =
      res.status === 403
        ? 'Staff accounts cannot place shop orders. Use a customer account.'
        : res.status === 409
          ? 'This piece is not available for purchase.'
          : 'Checkout could not start. Try again.'
    throw new Error(sanitizeApiMessage(json?.message, fallback))
  }
  if (!json?.data) {
    throw new Error(sanitizeApiMessage(json?.message, 'Checkout could not start. Try again.'))
  }
  // Caller typically window.location.assigns checkoutUrl when present.
  return json.data
}

import type {
  ApiResponse,
  Commission,
  CommissionRequest,
  PagedResponse,
  Artwork,
  ArtworkListing,
  ShopOrder,
  ShopStatus,
} from '@/types'
import type { UserRole } from '@/lib/auth'
import { invalidateArtworkCatalogs } from '@/lib/search/catalog'

export interface LoginResponse {
  token: string
  expiresIn: string
  role?: UserRole
}

const BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ||
  'http://localhost:8082/api/v1'

const CATEGORY_PARAM: Record<string, string> = {
  'Wall Art': 'wall-art',
  'Tables': 'table',
}

async function apiFetch(input: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(input, init)
  } catch {
    // Convert hard network failures into a normal HTTP response so Next.js
    // does not treat a down backend as an unhandled runtime error overlay.
    return new Response(null, { status: 503, statusText: 'Service Unavailable' })
  }
}

export async function getArtworks(
  category?: string,
  page: number = 0,
  size: number = 9,
  listing?: ArtworkListing,
  shopStatus?: ShopStatus
): Promise<ApiResponse<PagedResponse<Artwork>>> {
  const params = new URLSearchParams()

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

  params.append('page', page.toString())
  params.append('size', size.toString())

  const res = await apiFetch(`${BASE}/artworks?${params.toString()}`, {
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })

  if (!res.ok) throw new Error('Failed to fetch artworks')

  return res.json()
}

export async function getArtworkById(id: string): Promise<Artwork | null> {
  const res = await apiFetch(`${BASE}/artworks/${encodeURIComponent(id)}`, {
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })

  if (res.status === 404) return null
  if (!res.ok) throw new Error('Failed to fetch artwork')

  const json: ApiResponse<Artwork> = await res.json()
  return json.data
}

function asFormErrorMessage(message: string): string {
  const trimmed = message.trim()
  if (!trimmed) return trimmed
  return /[.!?)]$/.test(trimmed) ? trimmed : `${trimmed}.`
}

async function artworkMutationError(res: Response, fallback: string): Promise<Error> {
  if (res.status === 401 || res.status === 403) {
    return new Error('Please sign in again to save.')
  }
  try {
    const json = (await res.json()) as { message?: string }
    if (json.message?.trim()) return new Error(asFormErrorMessage(json.message))
  } catch {
    // ignore non-JSON bodies
  }
  return new Error(asFormErrorMessage(fallback))
}

/** Create artwork via multipart (metadata + optional images → Azure Blob). */
export async function createArtwork(
  token: string,
  formData: FormData
): Promise<ApiResponse<Artwork>> {
  const res = await apiFetch(`${BASE}/artworks`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
    credentials: 'omit',
    mode: 'cors',
  })
  if (!res.ok) throw await artworkMutationError(res, 'Failed to create artwork.')
  invalidateArtworkCatalogs()
  return res.json()
}

/** Update artwork via multipart. New images replace all existing images. */
export async function updateArtwork(
  token: string,
  id: string | number,
  formData: FormData
): Promise<ApiResponse<Artwork>> {
  const res = await apiFetch(`${BASE}/artworks/${encodeURIComponent(String(id))}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
    credentials: 'omit',
    mode: 'cors',
  })
  if (!res.ok) throw await artworkMutationError(res, 'Failed to update artwork.')
  invalidateArtworkCatalogs()
  return res.json()
}

/** Soft-delete artwork: removed from catalogs; order snapshots stay intact. */
export async function deleteArtwork(
  token: string,
  id: string | number,
): Promise<void> {
  const res = await apiFetch(`${BASE}/artworks/${encodeURIComponent(String(id))}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
    credentials: 'omit',
    mode: 'cors',
  })
  if (!res.ok) throw await artworkMutationError(res, 'Failed to delete artwork.')
  invalidateArtworkCatalogs()
}

export async function submitCommission(data: CommissionRequest) {
  const res = await apiFetch(`${BASE}/commissions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'omit',
    mode: 'cors',
  })
  if (!res.ok) throw new Error('Failed to submit commission.')
  return res.json()
}

export async function login(
  email: string,
  password: string
): Promise<ApiResponse<LoginResponse>> {
  const res = await apiFetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
    credentials: 'omit',
    mode: 'cors',
  })
  if (!res.ok) throw new Error('Login failed')
  return res.json()
}

export async function getCommissions(
  token: string
): Promise<ApiResponse<Commission[]>> {
  const res = await apiFetch(`${BASE}/commissions`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  if (res.status === 401 || res.status === 403) throw new Error('Unauthorized')
  if (!res.ok) throw new Error('Failed to fetch commissions')
  return res.json()
}

export async function getOrders(
  token: string
): Promise<ApiResponse<ShopOrder[]>> {
  const res = await apiFetch(`${BASE}/orders`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  if (res.status === 401 || res.status === 403) throw new Error('Unauthorized')
  if (!res.ok) throw new Error('Failed to fetch orders')
  return res.json()
}

export async function getOrderById(
  token: string,
  id: string | number
): Promise<ApiResponse<ShopOrder>> {
  const res = await apiFetch(`${BASE}/orders/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  if (res.status === 401 || res.status === 403) throw new Error('Unauthorized')
  if (res.status === 404) throw new Error('Not found')
  if (!res.ok) throw new Error('Failed to fetch order')
  return res.json()
}
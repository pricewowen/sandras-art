// Gateway client for the Next.js browser app. All hops go through BASE, not microservices directly.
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
import { softFetch } from '@/lib/http/softFetch'
import { invalidateArtworkCatalogs } from '@/lib/search/catalog'
import type { Admin, CreateAdminRequest, UpdateAdminRequest } from '@/types'

// Login body from auth-service. The token is stored in the jwt cookie by the login page.
export interface LoginResponse {
  token: string
  expiresIn: string
  role?: UserRole
}

// Browser talks to the gateway only. Microservices sit behind :8082.
// NEXT_PUBLIC_API_URL overrides the default when deployed behind another host.
const BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ||
  'http://localhost:8082/api/v1'

// UI labels map to the slug values artwork-service expects on the query string.
const CATEGORY_PARAM: Record<string, string> = {
  'Wall Art': 'wall-art',
  'Tables': 'table',
}

// Soft HTTP: never throws. Down gateway becomes 503. Uses XHR in the browser so Next.js
// cannot open the runtime overlay on connection-refused TypeErrors from fetch.
// Every public catalog read and most mutations route through here.
async function apiFetch(input: string, init?: RequestInit): Promise<Response> {
  return softFetch(input, init)
}

// Empty or HTML error bodies from a down gateway must not throw during parse.
async function readJson<T>(res: Response): Promise<T | null> {
  try {
    return (await res.json()) as T
  } catch {
    return null
  }
}

/** 401 = clear session. 403 = stay signed in, wrong role or forbidden. */
function throwIfAuthFailed(res: Response): void {
  if (res.status === 401) throw new Error('Unauthorized')
  if (res.status === 403) throw new Error('You do not have permission to do that.')
}

// Returns null when artwork-service is down so pages show retry UI instead of an error page.
export async function getArtworks(
  category?: string,
  page: number = 0,
  size: number = 9,
  listing?: ArtworkListing,
  shopStatus?: ShopStatus
): Promise<ApiResponse<PagedResponse<Artwork>> | null> {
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

  // ApiResponse wraps the paged DTO from types/index.ts. Pages map rows to UI Artwork separately.
  const json = await readJson<ApiResponse<PagedResponse<Artwork>>>(res)
  if (!json?.data?.items) return null
  return json
}

// Missing and offline both return null. Callers decide between not-found and retry copy.
export async function getArtworkById(id: string): Promise<Artwork | null> {
  // Detail hop returns one API Artwork DTO. Detail pages map it before render.
  const res = await apiFetch(`${BASE}/artworks/${encodeURIComponent(id)}`, {
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })

  if (!res.ok) return null

  const json = await readJson<ApiResponse<Artwork>>(res)
  return json?.data ?? null
}

function asFormErrorMessage(message: string): string {
  const trimmed = message.trim()
  if (!trimmed) return trimmed
  return /[.!?)]$/.test(trimmed) ? trimmed : `${trimmed}.`
}

// Prefer the API message when present so the form can show a concrete reason.
async function artworkMutationError(res: Response, fallback: string): Promise<Error> {
  // 401 means expired or missing jwt. 403 means wrong role.
  if (res.status === 401) return new Error('Unauthorized')
  if (res.status === 403) return new Error('You do not have permission to do that.')
  try {
    const json = (await res.json()) as { message?: string }
    if (json.message?.trim()) return new Error(asFormErrorMessage(json.message))
  } catch {
    // ignore non-JSON bodies
  }
  return new Error(asFormErrorMessage(fallback))
}

// Multipart create then drop in-memory catalogs so shop and portfolio refetch fresh rows.
export async function createArtwork(
  token: string,
  formData: FormData
): Promise<ApiResponse<Artwork>> {
  // token comes from getJwtToken(). Gateway checks role before artwork-service accepts the upload.
  const res = await apiFetch(`${BASE}/artworks`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
    credentials: 'omit',
    mode: 'cors',
  })
  if (!res.ok) throw await artworkMutationError(res, 'Artwork could not be created. Try again.')
  invalidateArtworkCatalogs()
  const json = await readJson<ApiResponse<Artwork>>(res)
  if (!json) throw new Error('Artwork could not be created. Try again.')
  return json
}

// Same multipart path as create. Cache invalidate keeps browse lists in sync.
export async function updateArtwork(
  token: string,
  id: string | number,
  formData: FormData
): Promise<ApiResponse<Artwork>> {
  // PUT returns the updated API Artwork DTO. Admin forms map it back to UI state if needed.
  const res = await apiFetch(`${BASE}/artworks/${encodeURIComponent(String(id))}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
    credentials: 'omit',
    mode: 'cors',
  })
  if (!res.ok) throw await artworkMutationError(res, 'Artwork could not be updated. Try again.')
  invalidateArtworkCatalogs()
  const json = await readJson<ApiResponse<Artwork>>(res)
  if (!json) throw new Error('Artwork could not be updated. Try again.')
  return json
}

// Soft-delete hides the piece from catalogs. Past orders still keep their title snapshot.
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

export type ArtworkCheckoutResult = {
  success: boolean
  checkoutUrl?: string | null
  message?: string | null
}

// Public shop checkout. Stripe returns checkoutUrl when STRIPE_SECRET_KEY is set on the gateway.
export type ArtworkCheckoutBuyer = {
  customerEmail: string
  firstName: string
  lastName: string
  phone?: string
}

export type ArtworkCheckoutFulfillment = {
  fulfillmentMethod: 'pickup' | 'dropoff'
  addressLine1?: string
  addressLine2?: string
  fulfillmentNotes?: string
}

export async function checkoutArtwork(
  artworkId: string | number,
  buyer: ArtworkCheckoutBuyer,
  fulfillment?: ArtworkCheckoutFulfillment | null,
): Promise<ArtworkCheckoutResult> {
  const body: Record<string, string> = {
    customerEmail: buyer.customerEmail.trim(),
    firstName: buyer.firstName.trim(),
    lastName: buyer.lastName.trim(),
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

  // No jwt required. Buyer email and fulfillment hop to order-service via the gateway.
  const res = await apiFetch(
    `${BASE}/artworks/${encodeURIComponent(String(artworkId))}/checkout`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      credentials: 'omit',
      mode: 'cors',
    },
  )
  const json = await readJson<ApiResponse<ArtworkCheckoutResult>>(res)
  if (!res.ok) {
    throw new Error(
      json?.message?.trim() ||
        (res.status === 409
          ? 'This piece is not available for purchase.'
          : 'Checkout could not start. Try again.'),
    )
  }
  if (!json?.data) {
    throw new Error(json?.message?.trim() || 'Checkout could not start. Try again.')
  }
  return json.data
}

// Mutations still throw so the commission form can show an inline error.
export async function submitCommission(
  data: CommissionRequest
): Promise<ApiResponse<Commission>> {
  // Public POST. Response may include uploadToken for a follow-up image hop.
  const res = await apiFetch(`${BASE}/commissions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'omit',
    mode: 'cors',
  })
  if (!res.ok) {
    const json = await readJson<ApiResponse<Commission>>(res)
    throw new Error(json?.message?.trim() || 'Your commission request could not be sent. Try again.')
  }
  const json = await readJson<ApiResponse<Commission>>(res)
  if (!json) throw new Error('Your commission request could not be sent. Try again.')
  return json
}

// Second step after JSON create. Files go to the references container without a watermark.
export async function uploadCommissionImages(
  commissionId: number,
  files: File[],
  uploadToken: string,
): Promise<ApiResponse<{ id: number }>> {
  const formData = new FormData()
  for (const file of files) {
    formData.append('images', file)
  }
  // uploadToken is a one-time hop from the create response, not the jwt cookie.
  const res = await apiFetch(
    `${BASE}/commissions/${encodeURIComponent(String(commissionId))}/images`,
    {
      method: 'POST',
      headers: { 'X-Upload-Token': uploadToken },
      body: formData,
      credentials: 'omit',
      mode: 'cors',
    },
  )
  if (!res.ok) {
    const json = await readJson<ApiResponse<{ id: number }>>(res)
    throw new Error(json?.message?.trim() || 'Your reference images could not be uploaded. Try again.')
  }
  const json = await readJson<ApiResponse<{ id: number }>>(res)
  if (!json) throw new Error('Your reference images could not be uploaded. Try again.')
  return json
}

// Returns a fresh JWT. The login form writes it into the jwt cookie via setJwtToken.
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
  const json = await readJson<ApiResponse<LoginResponse>>(res)
  if (!res.ok) {
    throw new Error(json?.message?.trim() || 'Your email or password is incorrect. Try again.')
  }
  if (!json?.data?.token) throw new Error('Your email or password is incorrect. Try again.')
  return json
}

export type RegisterCustomerPayload = {
  firstName: string
  lastName: string
  email: string
  password: string
}

export type RegisterCustomerResponse = {
  email: string
  firstName: string
}

// Public customer signup only. Never creates admin accounts.
export async function registerCustomer(
  payload: RegisterCustomerPayload,
): Promise<ApiResponse<RegisterCustomerResponse>> {
  const res = await apiFetch(`${BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      firstName: payload.firstName.trim(),
      lastName: payload.lastName.trim(),
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
    }),
    credentials: 'omit',
    mode: 'cors',
  })

  const json = await readJson<ApiResponse<RegisterCustomerResponse>>(res)

  if (res.status === 409) {
    throw new Error(json?.message?.trim() || 'An account already uses this email.')
  }
  if (res.status === 400 || res.status === 422) {
    throw new Error(json?.message?.trim() || 'Please check your details and try again.')
  }
  if (!res.ok) {
    throw new Error(json?.message?.trim() || 'Could not create your account. Try again in a moment.')
  }
  if (!json?.data) {
    throw new Error('Could not create your account. Try again in a moment.')
  }
  return json
}

export async function requestPasswordReset(email: string): Promise<void> {
  const res = await apiFetch(`${BASE}/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email.trim().toLowerCase() }),
    credentials: 'omit',
    mode: 'cors',
  })
  // Always treat as success to avoid email enumeration (backend also returns 200).
  if (!res.ok && res.status !== 200) {
    throw new Error('Could not send the password reset email. Try again in a moment.')
  }
}

export async function resetPasswordWithToken(
  token: string,
  newPassword: string,
): Promise<void> {
  const res = await apiFetch(`${BASE}/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, newPassword }),
    credentials: 'omit',
    mode: 'cors',
  })
  const json = await readJson<ApiResponse<null>>(res)
  if (!res.ok) {
    throw new Error(json?.message?.trim() || 'This password reset link is invalid or expired. Request a new one.')
  }
}

export type AuthMeProfile = {
  // Mirrors jwt role claim plus editable profile fields from auth-service.
  role: UserRole
  email: string
  firstName?: string
  lastName?: string
  phone?: string
  addressLine1?: string
  addressLine2?: string
}

export type UpdateProfilePayload = {
  firstName?: string
  lastName?: string
  phone?: string
  addressLine1?: string
  addressLine2?: string
}

// Profile read for account settings. Callers pass the jwt cookie value as Bearer token.
export async function getAuthMe(token: string): Promise<ApiResponse<AuthMeProfile>> {
  const res = await apiFetch(`${BASE}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  if (!res.ok) throw new Error('Your account could not be loaded. Try again.')
  const json = await readJson<ApiResponse<AuthMeProfile>>(res)
  if (!json?.data) throw new Error('Your account could not be loaded. Try again.')
  return json
}

export async function updateAuthMe(
  token: string,
  payload: UpdateProfilePayload,
): Promise<ApiResponse<AuthMeProfile>> {
  const res = await apiFetch(`${BASE}/auth/me`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    credentials: 'omit',
    mode: 'cors',
  })
  const json = await readJson<ApiResponse<AuthMeProfile>>(res)
  throwIfAuthFailed(res)
  if (res.status === 409) throw new Error(json?.message?.trim() || 'An account already uses this email.')
  if (!res.ok) throw new Error(json?.message?.trim() || 'Your profile could not be updated. Try again.')
  if (!json?.data) throw new Error('Your profile could not be updated. Try again.')
  return json
}

export async function changeAuthPassword(
  token: string,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const res = await apiFetch(`${BASE}/auth/me/password`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ currentPassword, newPassword }),
    credentials: 'omit',
    mode: 'cors',
  })
  const json = await readJson<ApiResponse<null>>(res)
  throwIfAuthFailed(res)
  if (!res.ok) throw new Error(json?.message?.trim() || 'Your password could not be updated. Try again.')
}

export async function requestEmailChange(
  token: string,
  currentPassword: string,
  newEmail: string,
): Promise<string> {
  const res = await apiFetch(`${BASE}/auth/me/email-change`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      currentPassword,
      newEmail: newEmail.trim().toLowerCase(),
    }),
    credentials: 'omit',
    mode: 'cors',
  })
  const json = await readJson<ApiResponse<null>>(res)
  if (res.status === 401) {
    throw new Error(json?.message?.trim() || 'Your current password is incorrect. Try again.')
  }
  if (res.status === 403) throw new Error(json?.message?.trim() || 'You do not have permission to do that. Sign in and try again.')
  if (res.status === 409) {
    throw new Error(json?.message?.trim() || 'An account already uses this email.')
  }
  if (!res.ok) {
    throw new Error(json?.message?.trim() || 'Your email change could not be started. Try again.')
  }
  return (
    json?.message?.trim() ||
    'Check your new inbox for a confirmation link.'
  )
}

export type ConfirmEmailChangeResult = {
  token: string
  role: UserRole
  email: string
  firstName?: string
  lastName?: string
}

// Email change confirmation returns a new JWT. Callers replace the jwt cookie with it.
export async function confirmEmailChange(
  confirmToken: string,
): Promise<ConfirmEmailChangeResult> {
  const res = await apiFetch(`${BASE}/auth/confirm-email-change`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: confirmToken }),
    credentials: 'omit',
    mode: 'cors',
  })
  const json = await readJson<ApiResponse<ConfirmEmailChangeResult>>(res)
  if (res.status === 409) {
    throw new Error(json?.message?.trim() || 'An account already uses this email.')
  }
  if (!res.ok) {
    throw new Error(json?.message?.trim() || 'This confirmation link is invalid or expired. Request a new one.')
  }
  if (!json?.data?.token) {
    throw new Error('Your email change could not be confirmed. Try again.')
  }
  return json.data
}

// Signup verification also returns a JWT so the user can sign in without a second login hop.
export async function verifySignupEmail(
  verifyToken: string,
): Promise<ConfirmEmailChangeResult> {
  const res = await apiFetch(`${BASE}/auth/verify-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: verifyToken }),
    credentials: 'omit',
    mode: 'cors',
  })
  const json = await readJson<ApiResponse<ConfirmEmailChangeResult>>(res)
  if (!res.ok) {
    throw new Error(json?.message?.trim() || 'This verification link is invalid or expired. Request a new one.')
  }
  if (!json?.data?.token) {
    throw new Error('Your email could not be verified. Try again.')
  }
  return json.data
}

export async function resendSignupVerification(email: string): Promise<string> {
  const res = await apiFetch(`${BASE}/auth/resend-verification`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email.trim().toLowerCase() }),
    credentials: 'omit',
    mode: 'cors',
  })
  const json = await readJson<ApiResponse<null>>(res)
  if (!res.ok) {
    throw new Error(json?.message?.trim() || 'Your verification email could not be sent. Try again.')
  }
  return (
    json?.message?.trim() ||
    'If an unverified account exists with this email, a new link has been sent.'
  )
}

// Customer inbox read. Soft-fails to an empty list when commission-service is down.
export async function getMyCommissions(
  token: string,
): Promise<ApiResponse<Commission[]>> {
  const res = await apiFetch(`${BASE}/commissions/my`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  if (!res.ok) {
    return { success: false, data: [], message: 'Service unavailable' }
  }
  const json = await readJson<ApiResponse<Commission[]>>(res)
  if (!json) {
    return { success: false, data: [], message: 'Service unavailable' }
  }
  return { success: true, data: json.data ?? [], message: json.message }
}

// Customer order history. Same soft empty list pattern as getMyCommissions.
export async function getMyOrders(token: string): Promise<ApiResponse<ShopOrder[]>> {
  const res = await apiFetch(`${BASE}/orders/my`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  if (!res.ok) {
    return { success: false, data: [], message: 'Service unavailable' }
  }
  const json = await readJson<ApiResponse<ShopOrder[]>>(res)
  if (!json) {
    return { success: false, data: [], message: 'Service unavailable' }
  }
  return { success: true, data: json.data ?? [], message: json.message }
}

// Owned order detail for account desk deep links.
export async function getMyOrderById(
  token: string,
  id: string | number,
): Promise<ApiResponse<ShopOrder>> {
  const res = await apiFetch(`${BASE}/orders/my/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  if (!res.ok) throw new Error('Your order could not be loaded. Try again.')
  const json = await readJson<ApiResponse<ShopOrder>>(res)
  if (!json?.data) throw new Error('Your order could not be loaded. Try again.')
  return json
}

// Owned commission detail for account desk deep links.
export async function getMyCommissionById(
  token: string,
  id: string | number,
): Promise<ApiResponse<Commission>> {
  const res = await apiFetch(`${BASE}/commissions/my/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  if (!res.ok) throw new Error('Your commission request could not be loaded. Try again.')
  const json = await readJson<ApiResponse<Commission>>(res)
  if (!json?.data) throw new Error('Your commission request could not be loaded. Try again.')
  return json
}

export async function getCommissions(
  token: string
): Promise<ApiResponse<Commission[]>> {
  // Walk paginated pages so admin desk filters see the full inbox.
  const size = 100
  const all: Commission[] = []
  let page = 0
  let totalPages = 1
  let lastMessage: string | undefined

  while (page < totalPages) {
    const params = new URLSearchParams({
      page: String(page),
      size: String(size),
    })
    // Admin Bearer token required. Gateway forwards to commission-service.
    const res = await apiFetch(`${BASE}/commissions?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
      credentials: 'omit',
      mode: 'cors',
    })
    throwIfAuthFailed(res)
    // Soft empty list when commission-service is down so the dashboard can still load other stats.
    if (!res.ok) {
      return {
        success: false,
        data: all,
        message: all.length > 0 ? 'Some commission requests could not be loaded. Try again.' : 'Service unavailable',
      }
    }
    const json = await readJson<ApiResponse<PagedResponse<Commission>>>(res)
    if (!json?.data) {
      return {
        success: false,
        data: all,
        message: all.length > 0 ? 'Some commission requests could not be loaded. Try again.' : 'Service unavailable',
      }
    }
    all.push(...(json.data.items ?? []))
    totalPages = Math.max(1, json.data.totalPages ?? 1)
    lastMessage = json.message
    page += 1
    // Safety: stop if a page returns fewer items than requested.
    if ((json.data.items?.length ?? 0) < size) break
  }

  return { success: true, data: all, message: lastMessage }
}

export async function getCommissionById(
  token: string,
  id: string | number
): Promise<ApiResponse<Commission>> {
  const res = await apiFetch(`${BASE}/commissions/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  if (!res.ok) throw new Error('Your commission request could not be loaded. Try again.')
  const json = await readJson<ApiResponse<Commission>>(res)
  if (!json?.data) throw new Error('Your commission request could not be loaded. Try again.')
  return json
}

export async function updateCommissionStatus(
  token: string,
  id: string | number,
  action: 'Reject',
  message: string,
): Promise<ApiResponse<Commission>> {
  const res = await apiFetch(`${BASE}/commissions/${id}/status`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ action, message }),
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  if (!res.ok) throw new Error('Commission status could not be updated. Try again.')
  const json = await readJson<ApiResponse<Commission>>(res)
  if (!json?.data) throw new Error('Commission status could not be updated. Try again.')
  return json
}

// Admin sends exact CAD offer. Customer pays full amount before work starts.
export async function sendCommissionOffer(
  token: string,
  id: string | number,
  amount: number,
  message: string,
): Promise<ApiResponse<Commission>> {
  const res = await apiFetch(`${BASE}/commissions/${id}/offer`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ amount, message }),
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  if (!res.ok) {
    const json = await readJson<ApiResponse<Commission>>(res)
    throw new Error(json?.message?.trim() || 'Offer could not be sent. Try again.')
  }
  const json = await readJson<ApiResponse<Commission>>(res)
  if (!json?.data) throw new Error('Offer could not be sent. Try again.')
  return json
}

export type CommissionCheckoutResult = {
  success: boolean
  checkoutUrl?: string | null
  message?: string | null
}

// Customer pays full offer. Stripe returns checkoutUrl when key is set; stub marks paid.
export async function checkoutCommission(
  token: string,
  id: string | number,
): Promise<CommissionCheckoutResult> {
  const res = await apiFetch(`${BASE}/commissions/${id}/checkout`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<CommissionCheckoutResult>>(res)
  if (!res.ok) {
    throw new Error(
      json?.message?.trim() ||
        (res.status === 404
          ? 'That page or item could not be found. Check the link and try again.'
          : 'Checkout could not start. Try again.'),
    )
  }
  if (!json?.data) {
    throw new Error(json?.message?.trim() || 'Checkout could not start. Try again.')
  }
  return json.data
}

// Guest commission detail via email access token (no JWT).
export async function getGuestCommissionByToken(
  accessToken: string,
): Promise<ApiResponse<Commission>> {
  const res = await apiFetch(
    `${BASE}/commissions/guest/${encodeURIComponent(accessToken)}`,
    {
      cache: 'no-store',
      credentials: 'omit',
      mode: 'cors',
    },
  )
  if (res.status === 404) {
    throw new Error('That page or item could not be found. Check the link and try again.')
  }
  if (!res.ok) throw new Error('This request did not load. Try again.')
  const json = await readJson<ApiResponse<Commission>>(res)
  if (!json?.data) throw new Error('This request did not load. Try again.')
  return json
}

// Guest commission pay via email access token (no JWT).
export async function checkoutGuestCommission(
  accessToken: string,
): Promise<CommissionCheckoutResult> {
  const res = await apiFetch(
    `${BASE}/commissions/guest/${encodeURIComponent(accessToken)}/checkout`,
    {
      method: 'POST',
      cache: 'no-store',
      credentials: 'omit',
      mode: 'cors',
    },
  )
  const json = await readJson<ApiResponse<CommissionCheckoutResult>>(res)
  if (!res.ok) {
    throw new Error(
      json?.message?.trim() ||
        (res.status === 404
          ? 'That page or item could not be found. Check the link and try again.'
          : 'Checkout could not start. Try again.'),
    )
  }
  if (!json?.data) {
    throw new Error(json?.message?.trim() || 'Checkout could not start. Try again.')
  }
  return json.data
}

// Guest order detail via email access token (no JWT).
export async function getGuestOrderByToken(
  accessToken: string,
): Promise<ApiResponse<ShopOrder>> {
  const res = await apiFetch(
    `${BASE}/orders/guest/${encodeURIComponent(accessToken)}`,
    {
      cache: 'no-store',
      credentials: 'omit',
      mode: 'cors',
    },
  )
  if (res.status === 404) {
    throw new Error('That page or item could not be found. Check the link and try again.')
  }
  if (!res.ok) throw new Error('This order did not load. Try again.')
  const json = await readJson<ApiResponse<ShopOrder>>(res)
  if (!json?.data) throw new Error('This order did not load. Try again.')
  return json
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
  throwIfAuthFailed(res)
  // Soft empty list when order-service is down so other dashboard panels can still fill.
  if (!res.ok) {
    return { success: false, data: [], message: 'Service unavailable' }
  }
  const json = await readJson<ApiResponse<ShopOrder[]>>(res)
  if (!json) {
    return { success: false, data: [], message: 'Service unavailable' }
  }
  return { success: true, data: json.data ?? [], message: json.message }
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
  throwIfAuthFailed(res)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  if (!res.ok) throw new Error('Your order could not be loaded. Try again.')
  const json = await readJson<ApiResponse<ShopOrder>>(res)
  if (!json?.data) throw new Error('Your order could not be loaded. Try again.')
  return json
}

export async function updateOrderStatus(
  token: string,
  id: string | number,
  status: string
): Promise<ApiResponse<ShopOrder>> {
  const res = await apiFetch(`${BASE}/orders/${id}/status`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status }),
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  if (!res.ok) throw new Error('Order status could not be updated. Try again.')
  const json = await readJson<ApiResponse<ShopOrder>>(res)
  if (!json?.data) throw new Error('Order status could not be updated. Try again.')
  return json
}

// Admin desk only. Uses raw fetch because these paths are behind auth and errors should surface.
export async function getAdminUsers(token: string): Promise<ApiResponse<Admin[]>> {
  const res = await fetch(`${BASE}/admin/users`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  if (!res.ok) throw new Error('Admin users could not be loaded. Try again.')
  return res.json()
}

export async function createAdminUser(
    token: string,
    data: CreateAdminRequest
): Promise<ApiResponse<Admin>> {
  const res = await fetch(`${BASE}/admin/users`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  if (!res.ok) {
    const errBody: ApiResponse<null> = await res.json().catch(() => null as never)
    throw new Error(errBody?.message || 'The admin user could not be created. Try again.')
  }
  return res.json()
}

export async function updateAdminUser(
    token: string,
    id: number,
    data: UpdateAdminRequest
): Promise<ApiResponse<Admin>> {
  const res = await fetch(`${BASE}/admin/users/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  if (!res.ok) throw new Error('This admin user could not be updated. Try again.')
  return res.json()
}
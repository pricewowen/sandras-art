// Gateway client for the Next.js browser app. All hops go through BASE, not microservices directly.
import type {
  ApiResponse,
  Commission,
  CommissionRequest,
  PagedResponse,
  ApiArtwork,
  ArtworkListing,
  ShopOrder,
  ShopStatus,
} from '@/types'
import type { UserRole } from '@/lib/auth'
import { getJwtToken } from '@/lib/auth'
import { normalizePersonName } from '@/lib/validation/name'
import { softFetch } from '@/lib/http/softFetch'
import { invalidateArtworkCatalogs } from '@/lib/search/catalog'
import type { Admin, CreateAdminRequest, UpdateAdminRequest, AdminCustomer, UpdateAdminCustomerRequest } from '@/types'

// Login body from auth-service. The token is stored in the jwt cookie by the login page.
interface LoginResponse {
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

/** 401 throws Unauthorized. Callers decide whether to clear session. 403 means wrong role or forbidden. */
function throwIfAuthFailed(res: Response): void {
  if (res.status === 401) throw new Error('Unauthorized')
  if (res.status === 403) throw new Error('You do not have permission to do that.')
}

/** softFetch maps hung requests to 408. Keep that distinct from auth and validation errors. */
function throwIfTimedOut(
  res: Response,
  json: { message?: string } | null | undefined,
): void {
  if (res.status === 408) {
    throw new Error(json?.message?.trim() || 'Request timed out. Try again.')
  }
}

/** 408 first, then other !ok becomes fallback (or API message when present). */
function throwIfHttpFailed(
  res: Response,
  json: { message?: string } | null | undefined,
  fallback: string,
): void {
  throwIfTimedOut(res, json)
  if (!res.ok) {
    throw new Error(json?.message?.trim() || fallback)
  }
}

/** Soft-fail lists keep empty data. 408 gets timeout copy instead of Service unavailable. */
function softFailUnavailableMessage(
  res: Response,
  json?: { message?: string } | null,
): string {
  if (res.status === 408) {
    return json?.message?.trim() || 'Request timed out. Try again.'
  }
  return 'Service unavailable'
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

// Missing and offline both return null. Callers decide between not-found and retry copy.
export async function getArtworkById(id: string): Promise<ApiArtwork | null> {
  // Detail hop returns one API ApiArtwork DTO. Detail pages map it before render.
  const res = await apiFetch(`${BASE}/artworks/${encodeURIComponent(id)}`, {
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })

  if (!res.ok) return null

  const json = await readJson<ApiResponse<ApiArtwork>>(res)
  return json?.data ?? null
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

// Mutations still throw so the commission form can show an inline error.
export async function submitCommission(
  data: CommissionRequest
): Promise<ApiResponse<Commission>> {
  // Public POST. Response may include uploadToken for a follow-up image hop.
  // Attach Bearer when present so staff JWTs are rejected server-side.
  const token = getJwtToken()
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await apiFetch(`${BASE}/commissions`, {
    method: 'POST',
    headers,
    body: JSON.stringify(data),
    credentials: 'omit',
    mode: 'cors',
  })
  const json = await readJson<ApiResponse<Commission>>(res)
  if (res.status === 403) {
    throwIfTimedOut(res, json)
    throw new Error(
      json?.message?.trim() ||
        'Staff accounts cannot submit commission requests. Use a customer account.',
    )
  }
  throwIfHttpFailed(
    res,
    json,
    'Your commission request could not be sent. Try again.',
  )
  if (!json) {
    throw new Error('Your commission request could not be sent. Try again.')
  }
  return json
}

// Second step after JSON create. Files go to the references container without a watermark.
export async function uploadCommissionImages(
  commissionId: number,
  files: File[],
  uploadToken: string,
): Promise<ApiResponse<{ id: number }>> {
  const formData = new FormData()
  // Field name images matches the multipart part name commission-service expects.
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
  const json = await readJson<ApiResponse<{ id: number }>>(res)
  throwIfHttpFailed(
    res,
    json,
    'Your reference images could not be uploaded. Try again.',
  )
  if (!json) throw new Error('Your reference images could not be uploaded. Try again.')
  return json
}

// Returns a fresh JWT. The login form writes it into the jwt cookie via setJwtToken.
export async function login(
  email: string,
  password: string
): Promise<ApiResponse<LoginResponse>> {
  // Login form then gateway then auth-service. Token becomes the jwt cookie next.
  const res = await apiFetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
    credentials: 'omit',
    mode: 'cors',
  })
  const json = await readJson<ApiResponse<LoginResponse>>(res)
  throwIfTimedOut(res, json)
  if (!res.ok) {
    throw new Error(json?.message?.trim() || 'Your email or password is incorrect. Try again.')
  }
  // Missing token means a bad payload even when HTTP looked fine.
  if (!json?.data?.token) throw new Error('Your email or password is incorrect. Try again.')
  return json
}

// Signup form fields before they go to auth-service via the gateway.
type RegisterCustomerPayload = {
  firstName: string
  lastName: string
  email: string
  password: string
}

// Narrow create response. Full JWT comes later after email verification.
type RegisterCustomerResponse = {
  email: string
  firstName: string
}

// Public customer signup only. Never creates admin accounts.
export async function registerCustomer(
  payload: RegisterCustomerPayload,
): Promise<ApiResponse<RegisterCustomerResponse>> {
  // UI form then trim and lowercase then gateway then auth-service then DB and verification email.
  const res = await apiFetch(`${BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      firstName: normalizePersonName(payload.firstName),
      lastName: normalizePersonName(payload.lastName),
      // Lowercase keeps email uniqueness consistent with auth-service.
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
    }),
    credentials: 'omit',
    mode: 'cors',
  })

  const json = await readJson<ApiResponse<RegisterCustomerResponse>>(res)

  // 409 means that email already exists in auth-service.
  if (res.status === 409) {
    throw new Error(json?.message?.trim() || 'An account already uses this email.')
  }
  throwIfTimedOut(res, json)
  // 400 and 422 are validation failures from the controller.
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

// Forgot-password form then gateway then auth-service then email with a reset link.
export async function requestPasswordReset(email: string): Promise<void> {
  const res = await apiFetch(`${BASE}/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email.trim().toLowerCase() }),
    credentials: 'omit',
    mode: 'cors',
  })
  // Always treat as success to avoid email enumeration. Backend also returns 200.
  throwIfTimedOut(res, null)
  if (!res.ok && res.status !== 200) {
    throw new Error('Could not send the password reset email. Try again in a moment.')
  }
}

// Reset page token then new password then gateway then auth-service updates the hash in DB.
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
  throwIfTimedOut(res, json)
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

// Editable profile fields from account settings. Email changes use a separate confirm hop.
export type UpdateProfilePayload = {
  firstName?: string
  lastName?: string
  phone?: string
  addressLine1?: string
  addressLine2?: string
}

// Profile read for account settings. Callers pass the jwt cookie value as Bearer token.
export async function getAuthMe(token: string): Promise<ApiResponse<AuthMeProfile>> {
  // Bearer goes to gateway then auth-service. Role claim is re-checked server-side.
  const res = await apiFetch(`${BASE}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<AuthMeProfile>>(res)
  throwIfHttpFailed(res, json, 'Your account could not be loaded. Try again.')
  if (!json?.data) throw new Error('Your account could not be loaded. Try again.')
  return json
}

// Account settings form then PATCH then gateway then auth-service then DB.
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
  throwIfTimedOut(res, json)
  if (res.status === 409) throw new Error(json?.message?.trim() || 'An account already uses this email.')
  if (!res.ok) throw new Error(json?.message?.trim() || 'Your profile could not be updated. Try again.')
  if (!json?.data) throw new Error('Your profile could not be updated. Try again.')
  return json
}

// Current password check then new hash write in auth-service. JWT cookie stays the same.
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
  throwIfTimedOut(res, json)
  if (!res.ok) throw new Error(json?.message?.trim() || 'Your password could not be updated. Try again.')
}

// Starts email change. auth-service sends a confirm link to the new inbox.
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
      // Lowercase matches register and login email rules in auth-service.
      newEmail: newEmail.trim().toLowerCase(),
    }),
    credentials: 'omit',
    mode: 'cors',
  })
  const json = await readJson<ApiResponse<null>>(res)
  throwIfTimedOut(res, json)
  // Wrong current password comes back as 401 with a form-friendly message.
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
  // Returned string is shown as success copy on the settings form.
  return (
    json?.message?.trim() ||
    'Check your new inbox for a confirmation link.'
  )
}

// Fresh session after email confirm or signup verify. Callers write token into the jwt cookie.
type ConfirmEmailChangeResult = {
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
  // Link token from email then gateway then auth-service then new JWT for the browser cookie.
  const res = await apiFetch(`${BASE}/auth/confirm-email-change`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: confirmToken }),
    credentials: 'omit',
    mode: 'cors',
  })
  const json = await readJson<ApiResponse<ConfirmEmailChangeResult>>(res)
  throwIfTimedOut(res, json)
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
  // Email link token then gateway then auth-service marks the account verified and issues JWT.
  const res = await apiFetch(`${BASE}/auth/verify-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: verifyToken }),
    credentials: 'omit',
    mode: 'cors',
  })
  const json = await readJson<ApiResponse<ConfirmEmailChangeResult>>(res)
  throwIfTimedOut(res, json)
  if (!res.ok) {
    throw new Error(json?.message?.trim() || 'This verification link is invalid or expired. Request a new one.')
  }
  if (!json?.data?.token) {
    throw new Error('Your email could not be verified. Try again.')
  }
  return json.data
}

// Resend form then gateway then auth-service then another verification email when needed.
export async function resendSignupVerification(email: string): Promise<string> {
  const res = await apiFetch(`${BASE}/auth/resend-verification`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email.trim().toLowerCase() }),
    credentials: 'omit',
    mode: 'cors',
  })
  const json = await readJson<ApiResponse<null>>(res)
  throwIfTimedOut(res, json)
  if (!res.ok) {
    throw new Error(json?.message?.trim() || 'Your verification email could not be sent. Try again.')
  }
  // Vague success copy avoids revealing whether the email exists unverified.
  return (
    json?.message?.trim() ||
    'If an unverified account exists with this email, a new link has been sent.'
  )
}

// Customer inbox read. Soft-fails to an empty list when commission-service is down.
export async function getMyCommissions(
  token: string,
): Promise<ApiResponse<Commission[]>> {
  // Bearer then gateway then commission-service filters rows to the signed-in customer.
  const res = await apiFetch(`${BASE}/commissions/my`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<Commission[]>>(res)
  if (!res.ok) {
    return { success: false, data: [], message: softFailUnavailableMessage(res, json) }
  }
  if (!json) {
    return { success: false, data: [], message: 'Service unavailable' }
  }
  return { success: true, data: json.data ?? [], message: json.message }
}

// Customer order history. Same soft empty list pattern as getMyCommissions.
export async function getMyOrders(token: string): Promise<ApiResponse<ShopOrder[]>> {
  // Bearer then gateway then order-service returns owned shop purchases only.
  const res = await apiFetch(`${BASE}/orders/my`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<ShopOrder[]>>(res)
  if (!res.ok) {
    return { success: false, data: [], message: softFailUnavailableMessage(res, json) }
  }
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
  // Account UI then Bearer then gateway then order-service ownership check.
  const res = await apiFetch(`${BASE}/orders/my/${encodeURIComponent(String(id))}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<ShopOrder>>(res)
  throwIfTimedOut(res, json)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  throwIfHttpFailed(res, json, 'Your order could not be loaded. Try again.')
  if (!json?.data) throw new Error('Your order could not be loaded. Try again.')
  return json
}

// Owned commission detail for account desk deep links.
export async function getMyCommissionById(
  token: string,
  id: string | number,
): Promise<ApiResponse<Commission>> {
  // Account UI then Bearer then gateway then commission-service ownership check.
  const res = await apiFetch(`${BASE}/commissions/my/${encodeURIComponent(String(id))}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<Commission>>(res)
  throwIfTimedOut(res, json)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  throwIfHttpFailed(res, json, 'Your commission request could not be loaded. Try again.')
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
    const json = await readJson<ApiResponse<PagedResponse<Commission>>>(res)
    if (!res.ok) {
      return {
        success: false,
        data: all,
        message: all.length > 0
          ? 'Some commission requests could not be loaded. Try again.'
          : softFailUnavailableMessage(res, json),
      }
    }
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

// Admin desk detail. Bearer then gateway then commission-service by numeric id.
export async function getCommissionById(
  token: string,
  id: string | number
): Promise<ApiResponse<Commission>> {
  const res = await apiFetch(`${BASE}/commissions/${encodeURIComponent(String(id))}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<Commission>>(res)
  throwIfTimedOut(res, json)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  throwIfHttpFailed(res, json, 'This request did not load. Try again.')
  if (!json?.data) throw new Error('This request did not load. Try again.')
  return json
}

// Admin reject action. Status form then PATCH then gateway then commission-service then email.
export async function updateCommissionStatus(
  token: string,
  id: string | number,
  action: 'Reject',
  message: string,
  admin: { firstName: string; lastName: string },
): Promise<ApiResponse<Commission>> {
  const res = await apiFetch(`${BASE}/commissions/${encodeURIComponent(String(id))}/status`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    // Admin name snapshot is stored on the commission row for the audit trail.
    body: JSON.stringify({
      action,
      message,
      adminFirstName: admin.firstName,
      adminLastName: admin.lastName,
    }),
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<Commission>>(res)
  throwIfTimedOut(res, json)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  throwIfHttpFailed(res, json, 'Commission status could not be updated. Try again.')
  if (!json?.data) throw new Error('Commission status could not be updated. Try again.')
  return json
}

// Admin sends exact CAD offer. Customer pays full amount before work starts.
export async function sendCommissionOffer(
  token: string,
  id: string | number,
  amount: number,
  message: string,
  admin: { firstName: string; lastName: string },
): Promise<ApiResponse<Commission>> {
  // Offer form then gateway then commission-service stores amount and emails the customer.
  const res = await apiFetch(`${BASE}/commissions/${encodeURIComponent(String(id))}/offer`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount,
      message,
      adminFirstName: admin.firstName,
      adminLastName: admin.lastName,
    }),
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<Commission>>(res)
  throwIfTimedOut(res, json)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  throwIfHttpFailed(res, json, 'Offer could not be sent. Try again.')
  if (!json?.data) throw new Error('Offer could not be sent. Try again.')
  return json
}

// Clears the staff claim so another admin can take the request.
export async function unassignCommission(
  token: string,
  id: string | number,
): Promise<ApiResponse<Commission>> {
  const res = await apiFetch(`${BASE}/commissions/${encodeURIComponent(String(id))}/unassign`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<Commission>>(res)
  throwIfTimedOut(res, json)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  throwIfHttpFailed(res, json, 'Request could not be unassigned. Try again.')
  if (!json?.data) throw new Error('Request could not be unassigned. Try again.')
  return json
}

// Stripe session result for a paid commission offer. Same shape as shop checkout.
type CommissionCheckoutResult = {
  success: boolean
  checkoutUrl?: string | null
  message?: string | null
}

// Customer pays full offer. Stripe returns checkoutUrl when key is set. Stub marks paid.
export async function checkoutCommission(
  token: string,
  id: string | number,
): Promise<CommissionCheckoutResult> {
  // Account pay button then Bearer then gateway then commission-service then Stripe.
  const res = await apiFetch(`${BASE}/commissions/${encodeURIComponent(String(id))}/checkout`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<CommissionCheckoutResult>>(res)
  throwIfTimedOut(res, json)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  throwIfHttpFailed(res, json, 'Checkout could not start. Try again.')
  if (!json?.data) {
    throw new Error(json?.message?.trim() || 'Checkout could not start. Try again.')
  }
  return json.data
}

// Guest commission detail via email access token. No JWT cookie is required.
export async function getGuestCommissionByToken(
  accessToken: string,
): Promise<ApiResponse<Commission>> {
  // Email link token then gateway then commission-service. Useful when the buyer is not signed in.
  const res = await apiFetch(
    `${BASE}/commissions/guest/${encodeURIComponent(accessToken)}`,
    {
      cache: 'no-store',
      credentials: 'omit',
      mode: 'cors',
    },
  )
  const json = await readJson<ApiResponse<Commission>>(res)
  throwIfTimedOut(res, json)
  if (res.status === 404) {
    throw new Error('That page or item could not be found. Check the link and try again.')
  }
  throwIfHttpFailed(res, json, 'This request did not load. Try again.')
  if (!json?.data) throw new Error('This request did not load. Try again.')
  return json
}

// Guest commission pay via email access token. No JWT cookie is required.
export async function checkoutGuestCommission(
  accessToken: string,
): Promise<CommissionCheckoutResult> {
  // Guest pay page then access token then gateway then commission-service then Stripe.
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
  throwIfTimedOut(res, json)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  throwIfHttpFailed(res, json, 'Checkout could not start. Try again.')
  if (!json?.data) {
    throw new Error(json?.message?.trim() || 'Checkout could not start. Try again.')
  }
  return json.data
}

// Guest order detail via email access token. No JWT cookie is required.
export async function getGuestOrderByToken(
  accessToken: string,
): Promise<ApiResponse<ShopOrder>> {
  // Email link token then gateway then order-service for guests who never signed in.
  const res = await apiFetch(
    `${BASE}/orders/guest/${encodeURIComponent(accessToken)}`,
    {
      cache: 'no-store',
      credentials: 'omit',
      mode: 'cors',
    },
  )
  const json = await readJson<ApiResponse<ShopOrder>>(res)
  throwIfTimedOut(res, json)
  if (res.status === 404) {
    throw new Error('That page or item could not be found. Check the link and try again.')
  }
  throwIfHttpFailed(res, json, 'This order did not load. Try again.')
  if (!json?.data) throw new Error('This order did not load. Try again.')
  return json
}

// Admin order inbox. Soft empty list when order-service is down so other dashboard panels can still fill.
export async function getOrders(
  token: string
): Promise<ApiResponse<ShopOrder[]>> {
  // Bearer then gateway then order-service for the full staff list.
  const res = await apiFetch(`${BASE}/orders`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<ShopOrder[]>>(res)
  if (!res.ok) {
    return { success: false, data: [], message: softFailUnavailableMessage(res, json) }
  }
  if (!json) {
    return { success: false, data: [], message: 'Service unavailable' }
  }
  return { success: true, data: json.data ?? [], message: json.message }
}

// Admin order detail by numeric id.
export async function getOrderById(
  token: string,
  id: string | number
): Promise<ApiResponse<ShopOrder>> {
  const res = await apiFetch(`${BASE}/orders/${encodeURIComponent(String(id))}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<ShopOrder>>(res)
  throwIfTimedOut(res, json)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  throwIfHttpFailed(res, json, 'This order did not load. Try again.')
  if (!json?.data) throw new Error('This order did not load. Try again.')
  return json
}

// Admin status form then PATCH then gateway then order-service then optional customer email.
export async function updateOrderStatus(
  token: string,
  id: string | number,
  status: string,
  admin: { firstName: string; lastName: string },
): Promise<ApiResponse<ShopOrder>> {
  const res = await apiFetch(`${BASE}/orders/${encodeURIComponent(String(id))}/status`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    // Admin name snapshot is stored on the order row when staff first touch it.
    body: JSON.stringify({
      status,
      adminFirstName: admin.firstName,
      adminLastName: admin.lastName,
    }),
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<ShopOrder>>(res)
  throwIfTimedOut(res, json)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  throwIfHttpFailed(res, json, 'Order status could not be updated. Try again.')
  if (!json?.data) throw new Error('Order status could not be updated. Try again.')
  return json
}

// Clears the staff claim so another admin can take the order.
export async function unassignOrder(
  token: string,
  id: string | number,
): Promise<ApiResponse<ShopOrder>> {
  const res = await apiFetch(`${BASE}/orders/${encodeURIComponent(String(id))}/unassign`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<ShopOrder>>(res)
  throwIfTimedOut(res, json)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  throwIfHttpFailed(res, json, 'Order could not be unassigned. Try again.')
  if (!json?.data) throw new Error('Order could not be unassigned. Try again.')
  return json
}

// Admin desk only. SUPER_ADMIN Bearer then gateway then auth-service admin user list.
export async function getAdminUsers(token: string): Promise<ApiResponse<Admin[]>> {
  const res = await apiFetch(`${BASE}/admin/users`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<Admin[]>>(res)
  throwIfHttpFailed(res, json, 'Admin users could not be loaded. Try again.')
  if (!json) throw new Error('Admin users could not be loaded. Try again.')
  return json
}

// SUPER_ADMIN detail by numeric id. Bearer then gateway then auth-service.
export async function getAdminUser(
    token: string,
    id: number,
): Promise<ApiResponse<Admin>> {
  const res = await apiFetch(`${BASE}/admin/users/${encodeURIComponent(String(id))}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<Admin>>(res)
  throwIfTimedOut(res, json)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  throwIfHttpFailed(res, json, 'Admin user could not be loaded. Try again.')
  if (!json?.data) throw new Error('Admin user could not be loaded. Try again.')
  return json
}

// Create-admin form then gateway then auth-service inserts a staff row in DB.
export async function createAdminUser(
    token: string,
    data: CreateAdminRequest
): Promise<ApiResponse<Admin>> {
  const res = await apiFetch(`${BASE}/admin/users`, {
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
  const json = await readJson<ApiResponse<Admin>>(res)
  throwIfTimedOut(res, json)
  if (!res.ok || !json?.data) {
    // Prefer gateway validation text when the body is JSON.
    throw new Error(json?.message || 'The admin user could not be created. Try again.')
  }
  return json
}

// Enable, disable, profile, or reset password for an existing staff account.
export async function updateAdminUser(
    token: string,
    id: number,
    data: UpdateAdminRequest
): Promise<ApiResponse<Admin>> {
  const res = await apiFetch(`${BASE}/admin/users/${encodeURIComponent(String(id))}`, {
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
  const json = await readJson<ApiResponse<Admin>>(res)
  throwIfHttpFailed(res, json, 'This admin user could not be updated. Try again.')
  if (!json?.data) throw new Error('This admin user could not be updated. Try again.')
  return json
}

// Admin users desk. SUPER_ADMIN Bearer then gateway then auth-service customer list.
export async function getAdminCustomers(
    token: string,
): Promise<ApiResponse<AdminCustomer[]>> {
  const res = await apiFetch(`${BASE}/admin/customers`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<AdminCustomer[]>>(res)
  throwIfHttpFailed(res, json, 'Customers could not be loaded. Try again.')
  if (!json) throw new Error('Customers could not be loaded. Try again.')
  return json
}

// Admin customer detail by numeric id from the users desk.
export async function getAdminCustomer(
    token: string,
    id: number,
): Promise<ApiResponse<AdminCustomer>> {
  const res = await apiFetch(`${BASE}/admin/customers/${encodeURIComponent(String(id))}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<AdminCustomer>>(res)
  throwIfTimedOut(res, json)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  throwIfHttpFailed(res, json, 'Customer could not be loaded. Try again.')
  if (!json?.data) throw new Error('Customer could not be loaded. Try again.')
  return json
}

// Customer edit form then PATCH then gateway then auth-service then DB.
export async function updateAdminCustomer(
    token: string,
    id: number,
    data: UpdateAdminCustomerRequest,
): Promise<ApiResponse<AdminCustomer>> {
  const res = await apiFetch(`${BASE}/admin/customers/${encodeURIComponent(String(id))}`, {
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
  const json = await readJson<ApiResponse<AdminCustomer>>(res)
  throwIfTimedOut(res, json)
  if (!res.ok || !json?.data) {
    throw new Error(json?.message || 'Customer could not be updated. Try again.')
  }
  return json
}

// Draft AI categorize payload. Admin must review before saving artwork fields.
type AICategorizeResult = {
  category: string | null
  tags: string[]
  draft: boolean
}

// Draft AI description payload. Same review-before-save rule as categorize.
type AIDescribeResult = {
  description: string | null
  tags: string[]
  draft: boolean
}

// Artwork form then Bearer then gateway then AI draft category. Never auto-saved.
export async function aiCategorizeArtwork(
    token: string,
    data: { title: string; medium?: string; dimensions?: string },
): Promise<ApiResponse<AICategorizeResult>> {
  const res = await apiFetch(`${BASE}/admin/ai/categorize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<AICategorizeResult>>(res)
  throwIfHttpFailed(res, json, 'AI suggestion could not be generated. Try again.')
  if (!json) throw new Error('AI suggestion could not be generated. Try again.')
  return json
}

// Artwork form then Bearer then gateway then AI draft description. Never auto-saved.
export async function aiDescribeArtwork(
    token: string,
    data: { title: string; medium?: string; dimensions?: string; category?: string },
): Promise<ApiResponse<AIDescribeResult>> {
  const res = await apiFetch(`${BASE}/admin/ai/describe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<AIDescribeResult>>(res)
  throwIfHttpFailed(res, json, 'AI suggestion could not be generated. Try again.')
  if (!json) throw new Error('AI suggestion could not be generated. Try again.')
  return json
}

// Draft commission review fields. Admin still writes the real reply.
type AICommissionCheckResult = {
  flaggedFields: string[]
  suggestedQuestions: string[]
  draft: boolean
}

// Short draft summary for the desk. Not stored on the commission row.
type AICommissionSummaryResult = {
  summary: string | null
  draft: boolean
}

// publicPath is the SO or SR style segment from the desk URL.
export async function aiCommissionCheck(
    token: string,
    publicPath: string,
): Promise<ApiResponse<AICommissionCheckResult>> {
  const res = await apiFetch(
    `${BASE}/admin/ai/commission-check/${encodeURIComponent(publicPath)}`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      credentials: 'omit',
      mode: 'cors',
    },
  )
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<AICommissionCheckResult>>(res)
  throwIfHttpFailed(res, json, 'AI check could not be generated. Try again.')
  if (!json) throw new Error('AI check could not be generated. Try again.')
  return json
}

// GET draft summary for the same publicPath. Advisory only for the admin.
export async function aiCommissionSummary(
    token: string,
    publicPath: string,
): Promise<ApiResponse<AICommissionSummaryResult>> {
  const res = await apiFetch(
    `${BASE}/admin/ai/commission-summary/${encodeURIComponent(publicPath)}`,
    {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
      credentials: 'omit',
      mode: 'cors',
    },
  )
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<AICommissionSummaryResult>>(res)
  throwIfHttpFailed(res, json, 'AI summary could not be generated. Try again.')
  if (!json) throw new Error('AI summary could not be generated. Try again.')
  return json
}

// Soft content check result. Does not block send by itself.
type AIModerateResult = {
  flagged: boolean
  reason: string
  confidence: string
}

// Reply composer text then Bearer then gateway then advisory moderation only.
export async function aiModerate(
    token: string,
    text: string,
): Promise<ApiResponse<AIModerateResult>> {
  const res = await apiFetch(`${BASE}/admin/ai/moderate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ text }),
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<AIModerateResult>>(res)
  throwIfHttpFailed(res, json, 'AI moderation could not run. Try again.')
  if (!json) throw new Error('AI moderation could not run. Try again.')
  return json
}

// Studio settings AI panel. Key is masked. Full secret stays in vault via auth-service.
export type AdminAiSettings = {
  configured: boolean
  maskedKey: string | null
  source: 'vault' | 'none' | string
  /** Desk AI help toggle from Studio settings. */
  enabled: boolean
}

// Studio settings Instagram panel. Token is masked. Homepage feed reads it server-side.
export type AdminInstagramSettings = {
  configured: boolean
  maskedToken: string | null
  source: 'vault' | 'none' | string
  expiresAt: string | null
  refreshRecommended: boolean
}

// Studio settings read. Bearer then gateway then auth-service vault status.
export async function getAdminAiSettings(
  token: string,
): Promise<ApiResponse<AdminAiSettings>> {
  const res = await apiFetch(`${BASE}/admin/settings/ai`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<AdminAiSettings>>(res)
  throwIfHttpFailed(res, json, 'AI settings did not load. Try again.')
  if (!json) throw new Error('AI settings did not load. Try again.')
  return json
}

// Studio settings form then PATCH then gateway then auth-service stores key and enabled flag.
export async function updateAdminAiSettings(
  token: string,
  body: { apiKey?: string; enabled?: boolean },
): Promise<ApiResponse<AdminAiSettings>> {
  const res = await apiFetch(`${BASE}/admin/settings/ai`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<AdminAiSettings>>(res)
  throwIfTimedOut(res, json)
  if (!res.ok) {
    throw new Error(json?.message || 'AI settings could not be saved.')
  }
  if (!json) throw new Error('AI settings could not be saved.')
  return json
}

// Studio settings Instagram read. Masked token only. Full token stays in vault.
export async function getAdminInstagramSettings(
    token: string,
): Promise<ApiResponse<AdminInstagramSettings>> {
  const res = await apiFetch(`${BASE}/admin/settings/instagram`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<AdminInstagramSettings>>(res)
  throwIfHttpFailed(res, json, 'Instagram settings did not load. Try again.')
  if (!json) throw new Error('Instagram settings did not load. Try again.')
  return json
}

// Paste token form then PATCH then gateway then auth-service vault. Homepage uses it next.
export async function updateAdminInstagramSettings(
    token: string,
    accessToken: string,
): Promise<ApiResponse<AdminInstagramSettings>> {
  const res = await apiFetch(`${BASE}/admin/settings/instagram`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ accessToken }),
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<AdminInstagramSettings>>(res)
  throwIfTimedOut(res, json)
  if (!res.ok) {
    throw new Error(json?.message || 'Instagram token could not be saved.')
  }
  if (!json) throw new Error('Instagram token could not be saved.')
  return json
}

// Extend button then POST then gateway then auth-service asks Instagram to refresh expiry.
export async function extendAdminInstagramToken(
    token: string,
): Promise<ApiResponse<AdminInstagramSettings>> {
  const res = await apiFetch(`${BASE}/admin/settings/instagram/extend`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    credentials: 'omit',
    mode: 'cors',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<AdminInstagramSettings>>(res)
  throwIfTimedOut(res, json)
  if (!res.ok) {
    throw new Error(json?.message || 'Instagram token could not be extended.')
  }
  if (!json) throw new Error('Instagram token could not be extended.')
  return json
}
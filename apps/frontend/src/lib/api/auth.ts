// Auth-service reads and mutations: login, signup, password reset, and account settings.
// Session JWT is HttpOnly. Browser never reads document.cookie for the token and never sets Bearer.
import { sanitizeApiMessage } from '@/lib/errors/userFacingMessage'
import type { ApiResponse } from '@/types'
import type { UserRole } from '@/lib/auth'
import { normalizePersonName } from '@/lib/validation/name'
import {
  BASE,
  apiFetch,
  readJson,
  throwIfAuthFailed,
  throwIfHttpFailed,
  throwIfTimedOut,
} from './http'

// Login body from auth BFF. HttpOnly cookie is set by the route handler, not returned here.
interface LoginResponse {
  role: UserRole | null
  email: string
  firstName?: string | null
  lastName?: string | null
}

// Same-origin BFF login. Route handler sets the HttpOnly jwt cookie on success.
// Does not use BASE. Stays on /api/auth/* so the cookie is written for this origin.
export async function login(
  email: string,
  password: string,
  rememberMe?: boolean,
): Promise<ApiResponse<LoginResponse>> {
  // Login form then /api/auth/login BFF then auth-service. Cookie is written server-side.
  // rememberMe lengthens cookie max-age when the BFF supports it.
  const res = await apiFetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, rememberMe }),
  })
  const json = await readJson<ApiResponse<LoginResponse>>(res)
  throwIfTimedOut(res, json)
  if (!res.ok) {
    throw new Error(sanitizeApiMessage(json?.message, 'Your email or password is incorrect. Try again.'))
  }
  if (!json?.data?.email) throw new Error('Your email or password is incorrect. Try again.')
  return json
}

// Signup form fields before they go to auth-service via the gateway.
type RegisterCustomerPayload = {
  firstName: string
  lastName: string
  email: string
  password: string
}

// Narrow create response. Full session comes later after email verification.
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
  })

  const json = await readJson<ApiResponse<RegisterCustomerResponse>>(res)

  // 409 means that email already exists in auth-service.
  if (res.status === 409) {
    throw new Error(sanitizeApiMessage(json?.message, 'An account already uses this email.'))
  }
  throwIfTimedOut(res, json)
  // 400 and 422 are validation failures from the controller.
  if (res.status === 400 || res.status === 422) {
    throw new Error(sanitizeApiMessage(json?.message, 'Please check your details and try again.'))
  }
  if (!res.ok) {
    throw new Error(sanitizeApiMessage(json?.message, 'Could not create your account. Try again in a moment.'))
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
  })
  const json = await readJson<ApiResponse<null>>(res)
  throwIfTimedOut(res, json)
  if (!res.ok) {
    throw new Error(sanitizeApiMessage(json?.message, 'This password reset link is invalid or expired. Request a new one.'))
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

// Profile read for account settings and admin desk name seeding on detail pages.
export async function getAuthMe(): Promise<ApiResponse<AuthMeProfile>> {
  // BFF reads HttpOnly cookie then gateway then auth-service. Role claim is re-checked server-side.
  const res = await apiFetch(`${BASE}/auth/me`, {
    cache: 'no-store',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<AuthMeProfile>>(res)
  throwIfHttpFailed(res, json, 'Your account could not be loaded. Try again.')
  if (!json?.data) throw new Error('Your account could not be loaded. Try again.')
  return json
}

// Account settings form then PATCH then gateway then auth-service then DB.
export async function updateAuthMe(
  payload: UpdateProfilePayload,
): Promise<ApiResponse<AuthMeProfile>> {
  const res = await apiFetch(`${BASE}/auth/me`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const json = await readJson<ApiResponse<AuthMeProfile>>(res)
  throwIfAuthFailed(res)
  throwIfTimedOut(res, json)
  // 409 can appear if a concurrent email change races. Prefer the gateway message.
  if (res.status === 409) throw new Error(sanitizeApiMessage(json?.message, 'An account already uses this email.'))
  if (!res.ok) throw new Error(sanitizeApiMessage(json?.message, 'Your profile could not be updated. Try again.'))
  if (!json?.data) throw new Error('Your profile could not be updated. Try again.')
  return json
}

// Current password check then new hash write in auth-service. HttpOnly session cookie stays the same.
export async function changeAuthPassword(
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const res = await apiFetch(`${BASE}/auth/me/password`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ currentPassword, newPassword }),
  })
  const json = await readJson<ApiResponse<null>>(res)
  throwIfAuthFailed(res)
  throwIfTimedOut(res, json)
  if (!res.ok) throw new Error(sanitizeApiMessage(json?.message, 'Your password could not be updated. Try again.'))
}

// Soft-disable own account (CUSTOMER / ADMIN). SUPER_ADMIN is rejected by auth-service.
// Caller should clear the HttpOnly session and leave protected routes after success.
export async function disableAuthMe(): Promise<void> {
  const res = await apiFetch(`${BASE}/auth/me`, {
    method: 'DELETE',
  })
  const json = await readJson<ApiResponse<null>>(res)
  throwIfAuthFailed(res)
  throwIfTimedOut(res, json)
  if (res.status === 403) {
    throw new Error(
      sanitizeApiMessage(json?.message, 'Studio owner accounts cannot be disabled from settings.'),
    )
  }
  if (!res.ok) {
    throw new Error(sanitizeApiMessage(json?.message, 'Your account could not be disabled. Try again.'))
  }
}

// Starts email change. auth-service sends a confirm link to the new inbox.
export async function requestEmailChange(
  currentPassword: string,
  newEmail: string,
): Promise<string> {
  const res = await apiFetch(`${BASE}/auth/me/email-change`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      currentPassword,
      // Lowercase matches register and login email rules in auth-service.
      newEmail: newEmail.trim().toLowerCase(),
    }),
  })
  const json = await readJson<ApiResponse<null>>(res)
  throwIfTimedOut(res, json)
  // Wrong current password is 400 (not 401) so the BFF keeps the session cookie.
  // Keep a 401 branch for older auth-service builds that still returned UNAUTHORIZED.
  if (res.status === 400 || res.status === 401) {
    const message = sanitizeApiMessage(
      json?.message,
      'Your current password is incorrect. Try again.',
    )
    // Session-expired 401 still uses the Unauthorized sentinel for handleUnauthorizedError.
    if (res.status === 401 && /^unauthorized$/i.test(message)) {
      throw new Error('Unauthorized')
    }
    throw new Error(message)
  }
  if (res.status === 403) throw new Error(sanitizeApiMessage(json?.message, 'You do not have permission to do that. Sign in and try again.'))
  if (res.status === 409) {
    throw new Error(sanitizeApiMessage(json?.message, 'An account already uses this email.'))
  }
  if (!res.ok) {
    throw new Error(sanitizeApiMessage(json?.message, 'Your email change could not be started. Try again.'))
  }
  // Returned string is shown as success copy on the settings form.
  return sanitizeApiMessage(
    json?.message,
    'Check your new inbox for a confirmation link.',
  )
}

// Profile snapshot after email confirm or signup verify. BFF sets HttpOnly cookie when applicable.
type ConfirmEmailChangeResult = {
  role: UserRole
  email: string
  firstName?: string
  lastName?: string
}

// Email change confirmation. BFF sets the HttpOnly jwt cookie on success.
export async function confirmEmailChange(
  confirmToken: string,
): Promise<ConfirmEmailChangeResult> {
  // Link token from email then /api/auth/confirm-email-change BFF then auth-service.
  // Same-origin /api/auth path so the cookie can be written for this origin.
  const res = await apiFetch('/api/auth/confirm-email-change', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: confirmToken }),
  })
  const json = await readJson<ApiResponse<ConfirmEmailChangeResult>>(res)
  throwIfTimedOut(res, json)
  if (res.status === 409) {
    throw new Error(sanitizeApiMessage(json?.message, 'An account already uses this email.'))
  }
  if (!res.ok) {
    throw new Error(sanitizeApiMessage(json?.message, 'This confirmation link is invalid or expired. Request a new one.'))
  }
  if (!json?.data?.email) {
    throw new Error('Your email change could not be confirmed. Try again.')
  }
  return json.data
}

// Signup verification. BFF sets HttpOnly cookie so the user can continue without a second login hop.
export async function verifySignupEmail(
  verifyToken: string,
): Promise<ConfirmEmailChangeResult> {
  // Email link token then /api/auth/verify-email BFF then auth-service marks the account verified.
  const res = await apiFetch('/api/auth/verify-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: verifyToken }),
  })
  const json = await readJson<ApiResponse<ConfirmEmailChangeResult>>(res)
  throwIfTimedOut(res, json)
  if (!res.ok) {
    throw new Error(sanitizeApiMessage(json?.message, 'This verification link is invalid or expired. Request a new one.'))
  }
  if (!json?.data?.email) {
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
  })
  const json = await readJson<ApiResponse<null>>(res)
  throwIfTimedOut(res, json)
  if (!res.ok) {
    throw new Error(sanitizeApiMessage(json?.message, 'Your verification email could not be sent. Try again.'))
  }
  // Vague success copy avoids revealing whether the email exists unverified.
  return sanitizeApiMessage(
    json?.message,
    'If an unverified account exists with this email, a new link has been sent.',
  )
}

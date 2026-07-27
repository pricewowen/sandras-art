// Auth-service reads and mutations: login, signup, password reset, and account settings.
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

// Login body from auth-service. The token is stored in the jwt cookie by the login page.
interface LoginResponse {
  token: string
  expiresIn: string
  role?: UserRole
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

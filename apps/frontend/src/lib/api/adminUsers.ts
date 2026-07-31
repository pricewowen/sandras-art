// SUPER_ADMIN desk reads and mutations for staff and customer account rows.
// All hops go through the gateway BASE on :8082, then auth-service.
// BFF reads HttpOnly jwt cookie. Browser never attaches a Bearer header itself.
import { sanitizeApiMessage } from '@/lib/errors/userFacingMessage'
import type {
  Admin,
  AdminCustomer,
  ApiResponse,
  CreateAdminRequest,
  UpdateAdminCustomerRequest,
  UpdateAdminRequest,
} from '@/types'
import { BASE, apiFetch, readJson, throwIfAuthFailed, throwIfHttpFailed, throwIfTimedOut } from './http'

// Admin desk only. BFF forwards SUPER_ADMIN session then gateway then auth-service admin user list.
export async function getAdminUsers(): Promise<ApiResponse<Admin[]>> {
  // no-store keeps the desk list fresh after create or enable toggles.
  const res = await apiFetch(`${BASE}/admin/users`, {
    cache: 'no-store',
  })
  // 401 clears session upstream. 403 means the viewer is not SUPER_ADMIN.
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<Admin[]>>(res)
  // throwIfHttpFailed also covers softFetch 408 timeouts.
  throwIfHttpFailed(res, json, 'Admin users could not be loaded. Try again.')
  if (!json) throw new Error('Admin users could not be loaded. Try again.')
  return json
}

// SUPER_ADMIN detail by numeric id. BFF session then gateway then auth-service.
export async function getAdminUser(
    id: number,
): Promise<ApiResponse<Admin>> {
  // encodeURIComponent keeps numeric ids safe if the desk ever passes string paths.
  const res = await apiFetch(`${BASE}/admin/users/${encodeURIComponent(String(id))}`, {
    cache: 'no-store',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<Admin>>(res)
  // Check 408 before 404 so a hang does not look like a missing user.
  throwIfTimedOut(res, json)
  // Missing id becomes not-found copy on the users desk detail page.
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  throwIfHttpFailed(res, json, 'Admin user could not be loaded. Try again.')
  if (!json?.data) throw new Error('Admin user could not be loaded. Try again.')
  return json
}

// Create-admin form then gateway then auth-service inserts a staff row in DB.
export async function createAdminUser(
    data: CreateAdminRequest
): Promise<ApiResponse<Admin>> {
  const res = await apiFetch(`${BASE}/admin/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    // Role, name, email, and password come from the create-admin form.
    body: JSON.stringify(data),
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<Admin>>(res)
  throwIfTimedOut(res, json)
  if (!res.ok || !json?.data) {
    // Prefer gateway validation text when the body is JSON.
    throw new Error(sanitizeApiMessage(json?.message, 'The admin user could not be created. Try again.'))
  }
  return json
}

// Enable, disable, profile, or reset password for an existing staff account.
export async function updateAdminUser(
    id: number,
    data: UpdateAdminRequest
): Promise<ApiResponse<Admin>> {
  const res = await apiFetch(`${BASE}/admin/users/${encodeURIComponent(String(id))}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    // Partial body. Only the fields the form changed are sent.
    body: JSON.stringify(data),
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<Admin>>(res)
  throwIfHttpFailed(res, json, 'This admin user could not be updated. Try again.')
  if (!json?.data) throw new Error('This admin user could not be updated. Try again.')
  return json
}

// Admin users desk. BFF forwards SUPER_ADMIN session then gateway then auth-service customer list.
export async function getAdminCustomers(): Promise<ApiResponse<AdminCustomer[]>> {
  const res = await apiFetch(`${BASE}/admin/customers`, {
    cache: 'no-store',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<AdminCustomer[]>>(res)
  throwIfHttpFailed(res, json, 'Customers could not be loaded. Try again.')
  if (!json) throw new Error('Customers could not be loaded. Try again.')
  return json
}

// Admin customer detail by numeric id from the users desk.
export async function getAdminCustomer(
    id: number,
): Promise<ApiResponse<AdminCustomer>> {
  const res = await apiFetch(`${BASE}/admin/customers/${encodeURIComponent(String(id))}`, {
    cache: 'no-store',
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
// Desk UI only sends enabled for status toggles. Profile fields stay customer-owned.
export async function updateAdminCustomer(
    id: number,
    data: UpdateAdminCustomerRequest,
): Promise<ApiResponse<AdminCustomer>> {
  const res = await apiFetch(`${BASE}/admin/customers/${encodeURIComponent(String(id))}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    // Partial profile and enabled flag. Never sends a password here.
    body: JSON.stringify(data),
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<AdminCustomer>>(res)
  throwIfTimedOut(res, json)
  if (!res.ok || !json?.data) {
    throw new Error(sanitizeApiMessage(json?.message, 'Customer could not be updated. Try again.'))
  }
  return json
}

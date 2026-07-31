// SUPER_ADMIN desk reads and mutations for staff and customer account rows.
// All hops go through the gateway BASE on :8082, then auth-service.
import type {
  Admin,
  AdminCustomer,
  ApiResponse,
  CreateAdminRequest,
  UpdateAdminCustomerRequest,
  UpdateAdminRequest,
} from '@/types'
import { BASE, apiFetch, readJson, throwIfAuthFailed, throwIfHttpFailed, throwIfTimedOut } from './http'

// Admin desk only. SUPER_ADMIN Bearer then gateway then auth-service admin user list.
export async function getAdminUsers(token: string): Promise<ApiResponse<Admin[]>> {
  const res = await apiFetch(`${BASE}/admin/users`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })
  // 401 clears session upstream. 403 means the viewer is not SUPER_ADMIN.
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
  // Missing id becomes not-found copy on the users desk detail page.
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
    // Role, name, email, and password come from the create-admin form.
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
    // Partial body. Only the fields the form changed are sent.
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
    // Partial profile and enabled flag. Never sends a password here.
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

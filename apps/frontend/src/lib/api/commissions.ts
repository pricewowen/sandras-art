// Commission request reads and mutations for customer, guest, and admin desk flows.
import type { ApiResponse, Commission, CommissionRequest, PagedResponse } from '@/types'
import { getJwtToken } from '@/lib/auth'
import {
  BASE,
  apiFetch,
  readJson,
  softFailUnavailableMessage,
  throwIfAuthFailed,
  throwIfHttpFailed,
  throwIfTimedOut,
} from './http'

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

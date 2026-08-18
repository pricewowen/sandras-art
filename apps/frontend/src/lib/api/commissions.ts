// Commission request reads and mutations for customer, guest, and admin desk flows.
// Browser uses BFF /api/v1 with HttpOnly cookie. Guest token routes do not need a session.
import { sanitizeApiMessage } from '@/lib/errors/userFacingMessage'
import type { ApiResponse, Commission, CommissionRequest, PagedResponse } from '@/types'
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
  // BFF forwards session when present so staff sessions are rejected server-side.
  const res = await apiFetch(`${BASE}/commissions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  const json = await readJson<ApiResponse<Commission>>(res)
  if (res.status === 403) {
    throwIfTimedOut(res, json)
    throw new Error(
      sanitizeApiMessage(
        json?.message,
        'Staff accounts cannot submit commission requests. Use a customer account.',
      ),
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
export async function getMyCommissions(): Promise<ApiResponse<Commission[]>> {
  // BFF forwards session then gateway then commission-service filters rows to the signed-in customer.
  const res = await apiFetch(`${BASE}/commissions/my`, {
    cache: 'no-store',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<Commission[]>>(res)
  if (!res.ok) {
    return { success: false, data: [], message: softFailUnavailableMessage(res, json) }
  }
  if (!json) {
    return { success: false, data: [], message: 'This did not load. Try again.' }
  }
  return { success: true, data: json.data ?? [], message: json.message }
}

// Owned commission detail for account desk deep links.
export async function getMyCommissionById(
  id: string | number,
): Promise<ApiResponse<Commission>> {
  // Account UI then BFF session then gateway then commission-service ownership check.
  // Detail reads throw so the page can show retry vs not-found.
  const res = await apiFetch(`${BASE}/commissions/my/${encodeURIComponent(String(id))}`, {
    cache: 'no-store',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<Commission>>(res)
  throwIfTimedOut(res, json)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  throwIfHttpFailed(res, json, 'Your commission request could not be loaded. Try again.')
  if (!json?.data) throw new Error('Your commission request could not be loaded. Try again.')
  return json
}

// Admin inbox. Walks paginated pages so desk filters see the full list client-side.
export async function getCommissions(): Promise<ApiResponse<Commission[]>> {
  // Page size 100 matches commission-service defaults and keeps the loop short for local data.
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
    // BFF forwards admin session then gateway then commission-service.
    const res = await apiFetch(`${BASE}/commissions?${params}`, {
      cache: 'no-store',
    })
    throwIfAuthFailed(res)
    // Soft empty list when commission-service is down so the dashboard can still load other stats.
    const json = await readJson<ApiResponse<PagedResponse<Commission>>>(res)
    if (!res.ok) {
      // Keep any pages already fetched. Partial success still helps the desk.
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
        message: all.length > 0 ? 'Some commission requests could not be loaded. Try again.' : 'This did not load. Try again.',
      }
    }
    all.push(...(json.data.items ?? []))
    // totalPages comes from commission-service. Floor at 1 so the loop always runs once.
    totalPages = Math.max(1, json.data.totalPages ?? 1)
    lastMessage = json.message
    page += 1
    // Safety: stop if a page returns fewer items than requested.
    if ((json.data.items?.length ?? 0) < size) break
  }

  return { success: true, data: all, message: lastMessage }
}

// Admin desk detail. BFF session then gateway then commission-service by numeric id.
export async function getCommissionById(
  id: string | number
): Promise<ApiResponse<Commission>> {
  const res = await apiFetch(`${BASE}/commissions/${encodeURIComponent(String(id))}`, {
    cache: 'no-store',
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
  id: string | number,
  action: 'Reject',
  message: string,
  admin: { firstName: string; lastName: string },
): Promise<ApiResponse<Commission>> {
  const res = await apiFetch(`${BASE}/commissions/${encodeURIComponent(String(id))}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    // Admin name snapshot is stored on the commission row for the audit trail.
    body: JSON.stringify({
      action,
      message,
      adminFirstName: admin.firstName,
      adminLastName: admin.lastName,
    }),
    cache: 'no-store',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<Commission>>(res)
  throwIfTimedOut(res, json)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  throwIfHttpFailed(res, json, 'Commission status could not be updated. Try again.')
  if (!json?.data) throw new Error('Commission status could not be updated. Try again.')
  return json
}

// Admin reopen. Closed returns to New, or Awaiting Payment when an unpaid offer remains.
export async function reopenCommission(
  id: string | number,
  admin: { firstName: string; lastName: string },
): Promise<ApiResponse<Commission>> {
  const res = await apiFetch(`${BASE}/commissions/${encodeURIComponent(String(id))}/reopen`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      adminFirstName: admin.firstName,
      adminLastName: admin.lastName,
    }),
    cache: 'no-store',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<Commission>>(res)
  throwIfTimedOut(res, json)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  throwIfHttpFailed(res, json, 'Request could not be reopened. Try again.')
  if (!json?.data) throw new Error('Request could not be reopened. Try again.')
  return json
}

// Admin sends exact CAD offer. Customer pays full amount before work starts.
export async function sendCommissionOffer(
  id: string | number,
  amount: number,
  message: string,
  admin: { firstName: string; lastName: string },
): Promise<ApiResponse<Commission>> {
  // Offer form then gateway then commission-service stores amount and emails the customer.
  const res = await apiFetch(`${BASE}/commissions/${encodeURIComponent(String(id))}/offer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amount,
      message,
      adminFirstName: admin.firstName,
      adminLastName: admin.lastName,
    }),
    cache: 'no-store',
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
  id: string | number,
): Promise<ApiResponse<Commission>> {
  // Desk unassign button then BFF session then gateway then commission-service clears assignee.
  const res = await apiFetch(`${BASE}/commissions/${encodeURIComponent(String(id))}/unassign`, {
    method: 'POST',
    cache: 'no-store',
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
  // Browser redirects here when Stripe is configured.
  checkoutUrl?: string | null
  message?: string | null
}

// Customer pays full offer. Stripe returns checkoutUrl when key is set. Stub marks paid.
export async function checkoutCommission(
  id: string | number,
): Promise<CommissionCheckoutResult> {
  // Account pay button then BFF session then gateway then commission-service then Stripe.
  const res = await apiFetch(`${BASE}/commissions/${encodeURIComponent(String(id))}/checkout`, {
    method: 'POST',
    cache: 'no-store',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<CommissionCheckoutResult>>(res)
  throwIfTimedOut(res, json)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  throwIfHttpFailed(res, json, 'Checkout could not start. Try again.')
  if (!json?.data) {
    throw new Error(sanitizeApiMessage(json?.message, 'Checkout could not start. Try again.'))
  }
  // Caller typically window.location.assigns checkoutUrl when present.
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
    },
  )
  const json = await readJson<ApiResponse<CommissionCheckoutResult>>(res)
  throwIfTimedOut(res, json)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  throwIfHttpFailed(res, json, 'Checkout could not start. Try again.')
  if (!json?.data) {
    throw new Error(sanitizeApiMessage(json?.message, 'Checkout could not start. Try again.'))
  }
  return json.data
}

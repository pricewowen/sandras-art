// Shop order reads and admin mutations for customer, guest, and admin desk flows.
// Creates happen after Stripe webhook on artwork-service. This module only reads and updates status.
// Browser uses BFF /api/v1 with HttpOnly cookie. Guest token routes do not need a session.
import type { ApiResponse, ShopOrder } from '@/types'
import {
  BASE,
  apiFetch,
  readJson,
  softFailUnavailableMessage,
  throwIfAuthFailed,
  throwIfHttpFailed,
  throwIfTimedOut,
} from './http'

// Customer order history. Same soft empty list pattern as getMyCommissions.
export async function getMyOrders(): Promise<ApiResponse<ShopOrder[]>> {
  // BFF forwards session then gateway then order-service returns owned shop purchases only.
  const res = await apiFetch(`${BASE}/orders/my`, {
    cache: 'no-store',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<ShopOrder[]>>(res)
  if (!res.ok) {
    // Soft-fail keeps the account orders page usable when order-service is down.
    return { success: false, data: [], message: softFailUnavailableMessage(res, json) }
  }
  if (!json) {
    return { success: false, data: [], message: 'This did not load. Try again.' }
  }
  return { success: true, data: json.data ?? [], message: json.message }
}

// Owned order detail for account desk deep links.
export async function getMyOrderById(
  id: string | number,
): Promise<ApiResponse<ShopOrder>> {
  // Account UI then BFF session then gateway then order-service ownership check.
  // Detail reads throw (not soft-fail) so the page can show retry vs not-found.
  const res = await apiFetch(`${BASE}/orders/my/${encodeURIComponent(String(id))}`, {
    cache: 'no-store',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<ShopOrder>>(res)
  throwIfTimedOut(res, json)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  throwIfHttpFailed(res, json, 'Your order could not be loaded. Try again.')
  if (!json?.data) throw new Error('Your order could not be loaded. Try again.')
  return json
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
export async function getOrders(): Promise<ApiResponse<ShopOrder[]>> {
  // BFF forwards session then gateway then order-service for the full staff list. No paging loop on orders yet.
  const res = await apiFetch(`${BASE}/orders`, {
    cache: 'no-store',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<ShopOrder[]>>(res)
  if (!res.ok) {
    return { success: false, data: [], message: softFailUnavailableMessage(res, json) }
  }
  if (!json) {
    return { success: false, data: [], message: 'This did not load. Try again.' }
  }
  return { success: true, data: json.data ?? [], message: json.message }
}

// Admin order detail by numeric id.
export async function getOrderById(
  id: string | number
): Promise<ApiResponse<ShopOrder>> {
  // Desk detail throws on failure so the admin page can show not-found or retry copy.
  const res = await apiFetch(`${BASE}/orders/${encodeURIComponent(String(id))}`, {
    cache: 'no-store',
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
  id: string | number,
  status: string,
  admin: { firstName: string; lastName: string },
): Promise<ApiResponse<ShopOrder>> {
  const res = await apiFetch(`${BASE}/orders/${encodeURIComponent(String(id))}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    // Admin name snapshot is stored on the order row when staff first touch it.
    body: JSON.stringify({
      status,
      adminFirstName: admin.firstName,
      adminLastName: admin.lastName,
    }),
    cache: 'no-store',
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
  id: string | number,
): Promise<ApiResponse<ShopOrder>> {
  // Desk unassign button then BFF session then gateway then order-service clears assignee.
  const res = await apiFetch(`${BASE}/orders/${encodeURIComponent(String(id))}/unassign`, {
    method: 'POST',
    cache: 'no-store',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<ShopOrder>>(res)
  throwIfTimedOut(res, json)
  if (res.status === 404) throw new Error('That page or item could not be found. Check the link and try again.')
  throwIfHttpFailed(res, json, 'Order could not be unassigned. Try again.')
  if (!json?.data) throw new Error('Order could not be unassigned. Try again.')
  return json
}

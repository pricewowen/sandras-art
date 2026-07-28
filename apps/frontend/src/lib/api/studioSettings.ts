// Studio settings vault panels: AI key and Instagram token. Secrets stay masked client-side.
// Full secrets live in auth-service vault. Homepage Instagram feed reads the token server-side.
import type { ApiResponse } from '@/types'
import { BASE, apiFetch, readJson, throwIfAuthFailed, throwIfHttpFailed, throwIfTimedOut } from './http'

// Studio settings AI panel. Key is masked. Full secret stays in vault via auth-service.
export type AdminAiSettings = {
  // True when a key is stored. Desk AI tools still respect enabled below.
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
  // ISO expiry from Instagram. Null when no token is stored.
  expiresAt: string | null
  // True when Studio settings should nudge the admin to extend soon.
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

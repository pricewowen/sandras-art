// Studio settings vault panels: AI key and Instagram token.
// Full secrets live in auth-service vault. Homepage Instagram feed reads the token server-side.
// BFF reads HttpOnly jwt cookie. Responses return status only, never the secret value.
import { sanitizeApiMessage } from '@/lib/errors/userFacingMessage'
import type { ApiResponse } from '@/types'
import { BASE, apiFetch, readJson, throwIfAuthFailed, throwIfHttpFailed, throwIfTimedOut } from './http'

// Studio settings AI panel. Status only, never the secret value.
export type AdminAiSettings = {
  configured: boolean
  // vault means Key Vault. env means process env fallback. none means not set.
  source: 'vault' | 'env' | 'none' | string
}

// Studio settings Instagram panel. Status only, never the secret value.
export type AdminInstagramSettings = {
  configured: boolean
  // vault means Key Vault. env means process env fallback. none means not set.
  source: 'vault' | 'env' | 'none' | string
}

// Studio settings read. BFF forwards session then gateway then auth-service vault status.
export async function getAdminAiSettings(): Promise<ApiResponse<AdminAiSettings>> {
  const res = await apiFetch(`${BASE}/admin/settings/ai`, {
    method: 'GET',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<AdminAiSettings>>(res)
  throwIfHttpFailed(res, json, 'AI settings did not load. Try again.')
  if (!json) throw new Error('AI settings did not load. Try again.')
  return json
}

// SUPER_ADMIN paste then PATCH then gateway then auth-service stores key in Key Vault.
export async function updateAdminAiSettings(
  body: { apiKey: string },
): Promise<ApiResponse<AdminAiSettings>> {
  // apiKey is sent once over HTTPS. Response only echoes configured and source.
  const res = await apiFetch(`${BASE}/admin/settings/ai`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<AdminAiSettings>>(res)
  throwIfTimedOut(res, json)
  if (!res.ok) {
    throw new Error(sanitizeApiMessage(json?.message, 'AI settings could not be saved.'))
  }
  if (!json) throw new Error('AI settings could not be saved.')
  return json
}

// Studio settings Instagram read. BFF session then gateway then auth-service vault status.
export async function getAdminInstagramSettings(): Promise<ApiResponse<AdminInstagramSettings>> {
  const res = await apiFetch(`${BASE}/admin/settings/instagram`, {
    method: 'GET',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<AdminInstagramSettings>>(res)
  throwIfHttpFailed(res, json, 'Instagram settings did not load. Try again.')
  if (!json) throw new Error('Instagram settings did not load. Try again.')
  return json
}

// Paste token form then PATCH then gateway then auth-service vault. Homepage uses it next.
export async function updateAdminInstagramSettings(
  accessToken: string,
): Promise<ApiResponse<AdminInstagramSettings>> {
  // accessToken is sent once over HTTPS. Response only echoes configured and source.
  const res = await apiFetch(`${BASE}/admin/settings/instagram`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ accessToken }),
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<AdminInstagramSettings>>(res)
  throwIfTimedOut(res, json)
  if (!res.ok) {
    throw new Error(sanitizeApiMessage(json?.message, 'Instagram token could not be saved.'))
  }
  if (!json) throw new Error('Instagram token could not be saved.')
  return json
}

// Extend button then POST then gateway then auth-service asks Instagram to refresh expiry.
export async function extendAdminInstagramToken(): Promise<ApiResponse<AdminInstagramSettings>> {
  // No body. auth-service uses the stored vault token to call Instagram long-lived refresh.
  const res = await apiFetch(`${BASE}/admin/settings/instagram/extend`, {
    method: 'POST',
  })
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<AdminInstagramSettings>>(res)
  throwIfTimedOut(res, json)
  if (!res.ok) {
    throw new Error(sanitizeApiMessage(json?.message, 'Instagram token could not be extended.'))
  }
  if (!json) throw new Error('Instagram token could not be extended.')
  return json
}

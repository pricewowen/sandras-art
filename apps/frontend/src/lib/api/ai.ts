// Admin desk AI helper drafts: artwork categorize/describe, commission check/summary, moderation.
// All results are advisory drafts. Admin must review before saving.
// Gateway routes these to the AI helper behind BASE. Nothing auto-saves to artwork-service.
import type { ApiResponse } from '@/types'
import { BASE, apiFetch, readJson, throwIfAuthFailed, throwIfHttpFailed } from './http'

// Draft AI categorize payload. Admin must review before saving artwork fields.
type AICategorizeResult = {
  category: string | null
  tags: string[]
  // draft true reminds the UI these values are suggestions only.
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
  // Title and optional medium or dimensions seed the draft. No image bytes are sent here.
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

// publicPath is the SO or SR style segment from the desk URL. Gateway resolves it to the row.
export async function aiCommissionCheck(
    token: string,
    publicPath: string,
): Promise<ApiResponse<AICommissionCheckResult>> {
  // Path segment only. Service loads the commission body server-side.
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
  // Composer text only. Result is a warning, not a hard block on send.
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

// Admin desk AI helper drafts: artwork describe, commission summary/draft reply.
// All results are advisory drafts. Admin must review before saving.
// Gateway routes these to the AI helper behind BASE. Nothing auto-saves to artwork-service.
// BFF reads HttpOnly jwt cookie. Browser never attaches a Bearer header itself.
import type { ApiResponse } from '@/types'
import { BASE, apiFetch, readJson, throwIfAuthFailed, throwIfHttpFailed } from './http'

// Draft AI description payload. Same review-before-save rule as other AI helpers.
type AIDescribeResult = {
  description: string | null
  // Single freeform Style field label (e.g. Abstract). Prefer over tags.
  style?: string | null
  tags: string[]
  // true means advisory only. UI must not treat this as a saved artwork field.
  draft: boolean
}

// Artwork form then BFF session then gateway then AI draft description. Never auto-saved.
export async function aiDescribeArtwork(
  data: {
    title: string
    medium?: string
    dimensions?: string
    category?: string
    // shop | portfolio. Portfolio copy must not sound buyable.
    listingType?: 'shop' | 'portfolio'
  },
): Promise<ApiResponse<AIDescribeResult>> {
  // POST body is form field values only. Image blobs are not sent on this hop.
  const res = await apiFetch(`${BASE}/admin/ai/describe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  // Mutations throw. Soft-fail empty lists are not used for AI helpers.
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<AIDescribeResult>>(res)
  throwIfHttpFailed(res, json, 'AI suggestion could not be generated. Try again.')
  if (!json) throw new Error('AI suggestion could not be generated. Try again.')
  return json
}

// Short draft summary for the desk. Not stored on the commission row.
type AICommissionSummaryResult = {
  summary: string | null
  // true means advisory only. Desk must not persist this as the commission status note.
  draft: boolean
}

// Customer-facing accept/decline message draft. Admin must review before send.
type AICommissionDraftReplyResult = {
  message: string | null
  // true means advisory only. Desk must not email this without an admin click.
  draft: boolean
}

// GET draft summary for the same publicPath. Advisory only for the admin.
export async function aiCommissionSummary(
  publicPath: string,
): Promise<ApiResponse<AICommissionSummaryResult>> {
  // publicPath is the commission public code or id segment from the desk URL.
  // encodeURIComponent keeps public codes with slashes or spaces safe in the path.
  const res = await apiFetch(
    `${BASE}/admin/ai/commission-summary/${encodeURIComponent(publicPath)}`,
    {
      method: 'GET',
    },
  )
  // 401 or 403 throw. Soft-fail empty lists are not used for AI helpers.
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<AICommissionSummaryResult>>(res)
  throwIfHttpFailed(res, json, 'AI summary could not be generated. Try again.')
  if (!json) throw new Error('AI summary could not be generated. Try again.')
  return json
}

// POST draft customer message for accept/decline. Never auto-sent.
export async function aiCommissionDraftReply(
  publicPath: string,
  data: { decision: 'accept' | 'decline'; offerAmount?: string },
): Promise<ApiResponse<AICommissionDraftReplyResult>> {
  // offerAmount is optional CAD text for accept drafts. Decline drafts ignore it.
  const res = await apiFetch(
    `${BASE}/admin/ai/commission-draft-reply/${encodeURIComponent(publicPath)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    },
  )
  throwIfAuthFailed(res)
  const json = await readJson<ApiResponse<AICommissionDraftReplyResult>>(res)
  throwIfHttpFailed(res, json, 'AI draft could not be generated. Try again.')
  if (!json) throw new Error('AI draft could not be generated. Try again.')
  return json
}

'use client'

// Commission detail: accept with a CAD offer and message, or decline with a message only.
// Closed rows can reopen back to New or Awaiting Payment. Calls go through the BFF
// to sendCommissionOffer, updateCommissionStatus, or reopenCommission.
// First successful update claims the request for that viewer; unassign returns it to the inbox.
// AI draft reply and summarize stay in local preview until Apply then Send reply.
// Status transitions stay server-enforced.

import { userFacingError } from '@/lib/errors/userFacingMessage'

import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'

import AdminAssignmentCard from '@/components/admin/AdminAssignmentCard'
import { AdminResourceLoading } from '@/components/admin/AdminDeskLoadState'
import AdminResourceDetail, {
  AdminMetaList,
  AdminResourceCard,
  AdminResourceEmpty,
  type AdminMetaItem,
} from '@/components/admin/AdminResourceDetail'
import { CommissionStatusBadge } from '@/components/admin/AdminStatusBadge'
import AiAssistButton from '@/components/admin/AiAssistButton'
import ReferenceImagesBlock from '@/components/artwork/ReferenceImagesBlock'
import { Button } from '@/components/ui/Button'
import CadPriceInput from '@/components/ui/CadPriceInput'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import FormStepReveal from '@/components/ui/FormStepReveal'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { Placeholders } from '@/lib/copy/placeholders'
import {
  aiCommissionDraftReply,
  aiCommissionSummary,
  getAuthMe,
  getCommissionById,
  reopenCommission,
  sendCommissionOffer,
  unassignCommission,
  updateCommissionStatus,
} from '@/lib/api'
import { useAuth } from '@/hooks/useAuth'
import {
  adminNameFromAuthMe,
  field,
  getAdminClaimState,
  handleAdminUnauthorized,
} from '@/lib/admin'
import { isForbiddenError, isNotFoundError } from '@/lib/auth'
import {
  formatBudgetRangeLabel,
  formatPhoneNumber,
  formatPrice,
  formatRelativeDay,
} from '@/lib/format'
import { parseCommissionDescription } from '@/lib/mappers/commission'
import {
  parseReferenceFilenames,
  requestNumberLabel,
  requestPublicPath,
} from '@/lib/refs'
import { commissionStatusKind, paymentActivityValue } from '@/lib/status'
import { FieldLimits } from '@/lib/validation/fieldLimits'
import type { Commission } from '@/types'

// Which confirm dialog is open before offer, decline, or reopen.
type ConfirmAction = 'Offer' | 'Reject' | 'Reopen' | null
// Parent select drives which reply fields are revealed.
type DecisionChoice = 'accept' | 'decline' | ''

type DecisionFieldErrors = {
  decision?: string
  offerAmount?: string
  reply?: string
}

const DECISION_OPTIONS = [
  { value: 'accept', label: 'Accept' },
  { value: 'decline', label: 'Decline' },
] as const

// Route-level detail page for a single commission request, keyed by the id URL param.
export default function AdminCommissionDetailView() {
  const router = useRouter()
  const params = useParams()
  const id = String(params.id ?? '')
  const { email: viewerAuthEmail, role: viewerRole } = useAuth()

  const [commission, setCommission] = useState<Commission | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Draft decision, CAD offer amount, and message before confirm.
  const [decision, setDecision] = useState<DecisionChoice>('')
  const [offerAmount, setOfferAmount] = useState('')
  const [reply, setReply] = useState('')
  const [fieldErrors, setFieldErrors] = useState<DecisionFieldErrors>({})
  const [actionError, setActionError] = useState('')
  const [busy, setBusy] = useState(false)
  const [unassignBusy, setUnassignBusy] = useState(false)
  const [aiBusy, setAiBusy] = useState(false)
  const [aiError, setAiError] = useState('')
  const [aiDraftMessage, setAiDraftMessage] = useState<string | null>(null)
  const [aiVisionSummary, setAiVisionSummary] = useState<string | null>(null)
  const [aiVisionBusy, setAiVisionBusy] = useState(false)
  const [aiVisionError, setAiVisionError] = useState('')
  // Offer or Reject confirm. Null means no dialog is open.
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null)
  // Awaiting Payment with an existing reply shows history until Update offer.
  const [editingOffer, setEditingOffer] = useState(false)
  // Profile name from getAuthMe is required on every offer or decline PATCH.
  const [adminFirstName, setAdminFirstName] = useState('')
  const [adminLastName, setAdminLastName] = useState('')
  const acceptOpen = decision === 'accept'
  const declineOpen = decision === 'decline'

  // Clear the error for this field.
  function clearFieldError(key: keyof DecisionFieldErrors) {
    setFieldErrors((previous) => {
      if (!previous[key]) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  // Detail fetch through BFF seeds reply and CAD offer amount from saved record.
  const loadCommission = useCallback(async (signal?: { cancelled: boolean }) => {
    if (!id) return

    setLoading(true)
    setError('')

    // Stay on the loading shell when claim-forbidden redirects so the empty state never flashes.
    let stayLoading = false
    try {
      const [response, meResponse] = await Promise.all([
        getCommissionById(id),
        getAuthMe(),
      ])
      if (signal?.cancelled) return
      setCommission(response.data)
      setReply(response.data.adminReply?.trim() ?? '')
      const amount = response.data.offerAmount
      setOfferAmount(
        amount != null && Number.isFinite(Number(amount))
          ? String(amount)
          : '',
      )
      const adminName = adminNameFromAuthMe(meResponse.data)
      setAdminFirstName(adminName.firstName)
      setAdminLastName(adminName.lastName)
    } catch (err) {
      if (signal?.cancelled) return
      if (handleAdminUnauthorized(err, router)) {
        stayLoading = true
        return
      }
      // Claim view gate: another admin holds the row. Bounce to the inbox list.
      if (isForbiddenError(err)) {
        stayLoading = true
        router.replace('/admin/commissions')
        return
      }
      if (isNotFoundError(err)) {
        setError('Request not found.')
      } else {
        setError('This request did not load. Try again.')
      }
      setCommission(null)
    } finally {
      if (!signal?.cancelled && !stayLoading) setLoading(false)
    }
  }, [id, router])

  useEffect(() => {
    const signal = { cancelled: false }
    void loadCommission(signal)
    return () => {
      signal.cancelled = true
    }
  }, [loadCommission])

  // Client-side claim gate after load. Wait for session so SUPER_ADMIN is not bounced early.
  useEffect(() => {
    if (loading || !commission) return
    if (!viewerAuthEmail || viewerRole == null) return
    const { canViewDetail } = getAdminClaimState(commission, {
      email: viewerAuthEmail,
      role: viewerRole,
    })
    if (!canViewDetail) {
      router.replace('/admin/commissions')
    }
  }, [loading, commission, viewerAuthEmail, viewerRole, router])

  // Parse CadPriceInput text into a positive CAD amount for sendCommissionOffer.
  function parsedOfferAmount(): number | null {
    const raw = offerAmount.trim()
    if (!raw) return null
    const value = Number(raw)
    if (!Number.isFinite(value) || value <= 0) return null
    return Math.round(value * 100) / 100
  }

  // Open confirm dialog after validating every visible decision field.
  function requestDecision() {
    const nextErrors: DecisionFieldErrors = {}
    const action: ConfirmAction =
      decision === 'accept' ? 'Offer' : decision === 'decline' ? 'Reject' : null

    if (!action) {
      nextErrors.decision = 'Choose accept or decline.'
    }

    const message = reply.trim()
    if (action) {
      if (!message) {
        nextErrors.reply = 'Message is required.'
      } else if (message.length > FieldLimits.textLong) {
        nextErrors.reply = `Message must be ${FieldLimits.textLong} characters or fewer.`
      }
    }

    // Accept path requires a positive CAD offer before ConfirmDialog opens.
    if (action === 'Offer') {
      const raw = offerAmount.trim()
      if (!raw) {
        nextErrors.offerAmount = 'Offer amount is required.'
      } else if (parsedOfferAmount() == null) {
        nextErrors.offerAmount = 'Enter a positive offer amount in CAD.'
      }
    }

    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setActionError('')
      return
    }

    setActionError('')
    setConfirmAction(action)
  }

  // Confirm then offer or decline. Gateway emails the customer on success.
  // Claim hop: first successful offer or reject assigns the viewer when unassigned.
  async function onConfirmDecision() {
    if (!confirmAction || !commission) return
    if (!adminFirstName || !adminLastName) {
      setActionError('Your profile name is required before updating. Check Account settings.')
      setConfirmAction(null)
      return
    }

    const message = reply.trim()
    const admin = { firstName: adminFirstName, lastName: adminLastName }
    setBusy(true)
    setActionError('')
    setFieldErrors({})
    try {
      // BFF path goes through gateway to commission-service.
      const path = requestPublicPath(commission)
      if (confirmAction === 'Offer') {
        const amount = parsedOfferAmount()
        if (amount == null) {
          setFieldErrors({ offerAmount: 'Enter a positive offer amount in CAD.' })
          setConfirmAction(null)
          return
        }
        // sendCommissionOffer stores CAD amount and reply, then emails the customer.
        // Status becomes awaiting payment. Response body refreshes local commission state.
        const response = await sendCommissionOffer(path, amount, message, admin)
        setCommission(response.data)
        setReply(response.data.adminReply?.trim() ?? message)
        if (response.data.offerAmount != null) {
          setOfferAmount(String(response.data.offerAmount))
        }
      } else {
        // Reject closes the request with message only. No CAD offer is sent.
        // Status hop: updateCommissionStatus Reject then request is closed.
        const response = await updateCommissionStatus(
          path,
          'Reject',
          message,
          admin,
        )
        setCommission(response.data)
        setReply(response.data.adminReply?.trim() ?? message)
      }
      // Collapse back to Reply sent history after a successful offer or decline.
      setEditingOffer(false)
      setConfirmAction(null)
    } catch (err) {
      if (handleAdminUnauthorized(err, router)) {
        return
      }
      setActionError(
        userFacingError(err, 'Could not send this reply. Try again.'),
      )
      setConfirmAction(null)
    } finally {
      setBusy(false)
    }
  }

  // Unassign clears the claim so another admin can update from the shared inbox.
  // SUPER_ADMIN can unassign any claim. Assignee can release their own.
  async function onUnassign() {
    if (!commission) return
    setUnassignBusy(true)
    setActionError('')
    try {
      const response = await unassignCommission(requestPublicPath(commission))
      setCommission(response.data)
    } catch (err) {
      if (handleAdminUnauthorized(err, router)) {
        return
      }
      setActionError(
        userFacingError(err, 'Request could not be unassigned. Try again.'),
      )
    } finally {
      setUnassignBusy(false)
    }
  }

  // Reopen hop. Closed returns to New, or Awaiting Payment when an unpaid offer remains.
  async function onConfirmReopen() {
    if (!commission) return
    if (!adminFirstName || !adminLastName) {
      setActionError('Your profile name is required before updating. Check Account settings.')
      setConfirmAction(null)
      return
    }

    setBusy(true)
    setActionError('')
    try {
      const response = await reopenCommission(requestPublicPath(commission), {
        firstName: adminFirstName,
        lastName: adminLastName,
      })
      setCommission(response.data)
      setReply(response.data.adminReply?.trim() ?? '')
      const amount = response.data.offerAmount
      setOfferAmount(
        amount != null && Number.isFinite(Number(amount))
          ? String(amount)
          : '',
      )
      setDecision('')
      setEditingOffer(false)
      setConfirmAction(null)
    } catch (err) {
      if (handleAdminUnauthorized(err, router)) {
        return
      }
      setActionError(
        userFacingError(err, 'Request could not be reopened. Try again.'),
      )
      setConfirmAction(null)
    } finally {
      setBusy(false)
    }
  }

  // AI draft stays in aiDraftMessage until Apply. It never PATCHes the commission by itself.
  async function onAiDraftReply() {
    if (!commission) return
    if (decision !== 'accept' && decision !== 'decline') {
      setAiError('Choose accept or decline before drafting a message.')
      setAiDraftMessage(null)
      return
    }
    if (decision === 'accept') {
      const raw = offerAmount.trim()
      const amount = Number(raw)
      if (!raw || !Number.isFinite(amount) || amount <= 0) {
        setAiError('Enter a positive offer amount before drafting a message.')
        setAiDraftMessage(null)
        return
      }
    }
    setAiBusy(true)
    setAiError('')
    setAiDraftMessage(null)
    try {
      const path = requestPublicPath(commission)
      const draftRes = await aiCommissionDraftReply(path, {
        decision,
        ...(decision === 'accept' ? { offerAmount: offerAmount.trim() } : {}),
      })
      const message = draftRes.data.message?.trim() || null
      setAiDraftMessage(message)
      if (!message) {
        setAiError('AI returned no draft for this request.')
      }
    } catch (err) {
      if (handleAdminUnauthorized(err, router)) {
        return
      }
      setAiError(userFacingError(err, 'AI draft failed. Try again.'))
    } finally {
      setAiBusy(false)
    }
  }

  // Apply copies the draft into the reply textarea only. Send reply still confirms and saves.
  function applyAiDraftMessage() {
    if (!aiDraftMessage) return
    setReply(aiDraftMessage)
    clearFieldError('reply')
    setAiDraftMessage(null)
  }

  // Summary is display-only assist. It never writes back to commission-service.
  async function onAiSummarizeRequest() {
    if (!commission) return
    setAiVisionBusy(true)
    setAiVisionError('')
    setAiVisionSummary(null)
    try {
      const path = requestPublicPath(commission)
      const summaryRes = await aiCommissionSummary(path)
      const summary = summaryRes.data.summary?.trim() || null
      setAiVisionSummary(summary)
      if (!summary) {
        setAiVisionError('AI returned no summary for this request.')
      }
    } catch (err) {
      if (handleAdminUnauthorized(err, router)) {
        return
      }
      setAiVisionError(userFacingError(err, 'AI summarize failed. Try again.'))
    } finally {
      setAiVisionBusy(false)
    }
  }

  // Viewer claim state for gates. Computed before early returns so redirect can hide detail.
  const claimState = commission
    ? getAdminClaimState(commission, {
        email: viewerAuthEmail,
        role: viewerRole,
      })
    : null
  // Non-super lockedOut: show loading while replace fires instead of a grayed detail page.
  const redirectingAway =
    Boolean(commission && claimState && !claimState.canViewDetail)

  if (loading || redirectingAway) {
    return (
      <AdminResourceLoading
        title="Request"
        backHref="/admin/commissions"
        backLabel="Back to requests"
      />
    )
  }

  if (error || !commission || !claimState) {
    return (
      <AdminResourceEmpty
        title="Request"
        message={error || 'Request not found.'}
        backHref="/admin/commissions"
        backLabel="Back to requests"
      />
    )
  }

  const name = `${commission.firstName} ${commission.lastName}`.trim()
  const kind = commissionStatusKind(commission.status)
  // Offer/decline while New or Awaiting Payment. Locked after pay or close.
  const canDecide = kind === 'new' || kind === 'awaiting-payment'
  const settled = !canDecide
  // Awaiting Payment with a recorded offer/reply shows history until Update offer.
  const hasRecordedReply =
    Boolean(commission.adminReply?.trim()) || commission.offerAmount != null
  const showReplyHistory =
    settled || (kind === 'awaiting-payment' && hasRecordedReply && !editingOffer)
  // Viewer claim state: lockedOut blocks decisions, canUnassign gates the assignment card.
  // SUPER_ADMIN lockedOut can still view (and unassign); non-super was redirected above.
  const { viewerEmail, lockedOut, canUnassign } = claimState
  const showDecisionForm = canDecide && !lockedOut && !showReplyHistory
  const decisionLocked = !showDecisionForm
  // Description blob plus uploaded images fill reference slots for display.
  const parsed = parseCommissionDescription(commission.description)
  const referenceFiles = parseReferenceFilenames(parsed.referenceImages)
  const uploadedImages = commission.images ?? []

  // Always show three reference slots (empty boxes when unused).
  const REFERENCE_SLOT_COUNT = 3
  const referenceSlots = Array.from({ length: REFERENCE_SLOT_COUNT }, (_, index) => {
    const image = uploadedImages[index]
    if (image) {
      return {
        filename: image.originalFilename?.trim() || `Image ${index + 1}`,
        url: image.imageUrl,
      }
    }
    const filename = referenceFiles[index] ?? null
    return filename ? { filename } : null
  })

  // Customer contact and fulfillment fields for the aside card.
  // Order pairs for the 2-col meta grid: addresses together, then fulfillment + notes.
  const customerItems: AdminMetaItem[] = [
    field('First name', commission.firstName),
    field('Last name', commission.lastName),
    field('Email', commission.email),
    field(
      'Phone',
      commission.phone?.trim() ? formatPhoneNumber(commission.phone) : null,
    ),
    field('Address line 1', commission.addressLine1),
    field('Address line 2', commission.addressLine2),
    field(
      'Fulfillment',
      commission.fulfillmentMethod === 'pickup'
        ? 'Pickup in Calgary'
        : commission.fulfillmentMethod === 'dropoff'
          ? 'Drop-off in Calgary'
          : commission.fulfillmentMethod,
    ),
    field('Fulfillment notes', commission.fulfillmentNotes, { pre: true }),
  ]

  // Project brief fields parsed from commission columns and description blob.
  const projectItems: AdminMetaItem[] = [
    field('Piece type', commission.pieceType),
    field('Dimensions', commission.dimensions),
    field('Environment', parsed.environment),
    field('Mounting', parsed.mounting),
    field('Timeline', commission.timeline),
    field('Budget range', formatBudgetRangeLabel(commission.budgetRange)),
    field('Inspiration', commission.stylePreferences, { pre: true }),
    field('Materials and colours', commission.colorPreferences, { pre: true }),
  ]

  // Created, CAD offer, and payment for the activity aside card.
  const activityItems: AdminMetaItem[] = [
    field('Submitted', formatRelativeDay(commission.dateCreated)),
    field('Updated', formatRelativeDay(commission.dateUpdated)),
    ...(commission.offerAmount != null
      ? [field('Offer amount', formatPrice(Number(commission.offerAmount)))]
      : []),
    ...(commission.offerSentAt
      ? [field('Offer sent', formatRelativeDay(commission.offerSentAt))]
      : []),
    field('Payment', paymentActivityValue(commission.paidAt)),
  ]

  // Footer button opens validate then ConfirmDialog for offer or decline.
  const decisionActions = (
    <div className="admin-resource__actions">
      <Button
        type="button"
        variant="primary"
        className="studio-form__submit"
        disabled={busy || lockedOut}
        onClick={requestDecision}
      >
        {busy ? 'Sending…' : 'Send reply'}
      </Button>
    </div>
  )

  // Switching decision clears whichever errors and AI draft no longer apply to the new choice.
  function onDecisionChange(value: string) {
    // Anything other than accept or decline collapses back to the unset placeholder state.
    const next = (value === 'accept' || value === 'decline' ? value : '') as DecisionChoice
    setDecision(next)
    setAiDraftMessage(null)
    setAiError('')
    clearFieldError('decision')
    if (next !== 'accept') clearFieldError('offerAmount')
    if (!next) clearFieldError('reply')
    if (actionError) setActionError('')
  }

  // Shared Textarea for the accept and decline reply fields, only the id differs between the two FormStepReveal panels below.
  const messageField = (id: string) => (
    <Textarea
      label="Message"
      name="adminReply"
      id={id}
      rows={6}
      required
      maxLength={FieldLimits.textLong}
      showCount
      value={reply}
      error={fieldErrors.reply}
      onChange={(e) => {
        setReply(e.target.value)
        clearFieldError('reply')
        if (actionError) setActionError('')
      }}
    />
  )

  return (
    <>
      {/* Detail loaded with admin JWT via getCommissionById. Offer or decline PATCHes below. */}
      <AdminResourceDetail
        title={requestNumberLabel(commission)}
        lede={`${name} · ${commission.pieceType}`}
        badge={<CommissionStatusBadge status={commission.status} large />}
        error={actionError}
        backHref="/admin/commissions"
        backLabel="Back to requests"
        main={
          <AdminResourceCard
            title="Project"
            headerAction={
              // AI summarize is preview only. It never writes to commission-service.
              <AiAssistButton
                busy={aiVisionBusy}
                busyLabel="AI summarizing…"
                onClick={() => void onAiSummarizeRequest()}
              >
                AI summarize request
              </AiAssistButton>
            }
            headerExtra={
              aiVisionError || aiVisionSummary ? (
                <div className="ai-assist ai-assist--header">
                  {aiVisionError ? (
                    <p className="form-field-error" role="alert">
                      <span className="form-field-error__icon" aria-hidden>
                        !
                      </span>
                      <span>{aiVisionError}</span>
                    </p>
                  ) : null}
                  {aiVisionSummary ? (
                    <div className="ai-assist__preview" role="status">
                      <p className="ai-assist__title">AI summary</p>
                      <p className="ai-assist__lede">{aiVisionSummary}</p>
                    </div>
                  ) : null}
                </div>
              ) : null
            }
          >
            <div className="admin-resource__vision">
              <p className="admin-resource__meta-label">Project vision</p>
              <p className="admin-resource__brief">
                {parsed.vision || 'Not provided'}
              </p>
            </div>
            <AdminMetaList items={projectItems} />
            <ReferenceImagesBlock
              slots={referenceSlots}
              previewTitle={requestNumberLabel(commission)}
            />
          </AdminResourceCard>
        }
        actions={
          <AdminResourceCard
            title={showReplyHistory ? 'Reply sent' : 'Your response'}
            description={
              lockedOut
                ? 'Assigned to another admin. Unassign or ask them to release it before updating.'
                : showReplyHistory
                  ? undefined
                  : 'Send a short accept (with price) or decline. The customer is emailed when you update this.'
            }
            headerAction={
              showDecisionForm ? (
                // AI draft stays local until Apply then Send reply ConfirmDialog.
                <AiAssistButton
                  busy={aiBusy}
                  busyLabel="AI drafting…"
                  onClick={() => void onAiDraftReply()}
                >
                  AI draft message
                </AiAssistButton>
              ) : showReplyHistory && canDecide && !lockedOut ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="compact"
                  onClick={() => setEditingOffer(true)}
                >
                  Update offer
                </Button>
              ) : kind === 'closed' && !lockedOut ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="compact"
                  disabled={busy}
                  onClick={() => {
                    setActionError('')
                    setConfirmAction('Reopen')
                  }}
                >
                  Reopen request
                </Button>
              ) : undefined
            }
            headerExtra={
              showDecisionForm && (aiError || aiDraftMessage) ? (
                <div className="ai-assist ai-assist--header">
                  {aiError ? (
                    <p className="form-field-error" role="alert">
                      <span className="form-field-error__icon" aria-hidden>
                        !
                      </span>
                      <span>{aiError}</span>
                    </p>
                  ) : null}

                  {aiDraftMessage ? (
                    <div className="ai-assist__preview" role="region" aria-label="AI draft message">
                      <p className="ai-assist__title">AI draft message</p>
                      <p className="ai-assist__lede">{aiDraftMessage}</p>
                      <div className="ai-assist__actions">
                        <AiAssistButton type="button" showIcon={false} onClick={applyAiDraftMessage}>
                          Apply AI draft
                        </AiAssistButton>
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null
            }
            footer={decisionLocked ? undefined : decisionActions}
          >
            {showReplyHistory ? (
              <>
                {commission.offerAmount != null ? (
                  <p className="admin-resource__brief">
                    Offer: {formatPrice(Number(commission.offerAmount))}
                  </p>
                ) : null}
                {commission.adminReply ? (
                  <p className="admin-resource__brief">{commission.adminReply}</p>
                ) : (
                  <p className="admin-resource__muted">No message was recorded.</p>
                )}
              </>
            ) : lockedOut ? (
              <p className="admin-resource__muted">
                This request is assigned to another admin.
              </p>
            ) : (
              <div className="studio-form__group">
                <Select
                  id="commission-decision"
                  name="decision"
                  label="Decision"
                  required
                  value={decision}
                  onChange={(e) => onDecisionChange(e.target.value)}
                  placeholder="Choose accept or decline"
                  options={[...DECISION_OPTIONS]}
                  hint="Accept includes an offer amount. Decline closes the request. You can reopen it later."
                  error={fieldErrors.decision}
                />

                <FormStepReveal open={acceptOpen}>
                  {/* CAD offer amount becomes sendCommissionOffer payload after confirm. */}
                  <CadPriceInput
                    label="Offer amount"
                    name="offerAmount"
                    id="commission-offer-amount"
                    placeholder={Placeholders.price}
                    required={acceptOpen}
                    value={offerAmount}
                    error={fieldErrors.offerAmount}
                    onValueChange={(amount) => {
                      setOfferAmount(amount)
                      setAiDraftMessage(null)
                      setAiError('')
                      clearFieldError('offerAmount')
                      if (actionError) setActionError('')
                    }}
                    hint="Full price the customer pays to start. Keep the message brief."
                  />
                  {messageField('commission-reply-accept')}
                </FormStepReveal>

                <FormStepReveal open={declineOpen}>
                  {messageField('commission-reply-decline')}
                </FormStepReveal>
              </div>
            )}
          </AdminResourceCard>
        }
        aside={
          <>
            <AdminAssignmentCard
              row={commission}
              viewerEmail={viewerEmail}
              canUnassign={canUnassign}
              resourceLabel={requestNumberLabel(commission)}
              busy={unassignBusy}
              onUnassign={() => onUnassign()}
            />
            {/* Customer contact and activity come from getCommissionById under the admin JWT. */}
            <AdminResourceCard title="Customer">
              <AdminMetaList items={customerItems} />
            </AdminResourceCard>
            <AdminResourceCard title="Activity">
              <AdminMetaList items={activityItems} />
            </AdminResourceCard>
          </>
        }
      />

      {/* Confirm then sendCommissionOffer with CAD amount and reply message. */}
      <ConfirmDialog
        open={confirmAction === 'Offer'}
        title="Send this reply?"
        confirmLabel="Send reply"
        cancelLabel="Keep reviewing"
        busy={busy}
        onCancel={() => {
          if (!busy) setConfirmAction(null)
        }}
        onConfirm={() => {
          void onConfirmDecision()
        }}
      >
        <p>
          The customer gets this short reply and offer by email.{' '}
          {requestNumberLabel(commission)} will wait for payment
          {parsedOfferAmount() != null
            ? ` of ${formatPrice(parsedOfferAmount()!)}`
            : ''}
          .
        </p>
      </ConfirmDialog>

      {/* Confirm then updateCommissionStatus Reject. Request closes without CAD offer. */}
      <ConfirmDialog
        open={confirmAction === 'Reject'}
        title="Send this reply?"
        confirmLabel="Send reply"
        cancelLabel="Keep reviewing"
        busy={busy}
        onCancel={() => {
          if (!busy) setConfirmAction(null)
        }}
        onConfirm={() => {
          void onConfirmDecision()
        }}
      >
        <p>
          The customer gets this short decline by email.{' '}
          {requestNumberLabel(commission)} will be closed.
        </p>
      </ConfirmDialog>

      <ConfirmDialog
        open={confirmAction === 'Reopen'}
        title="Reopen this request?"
        confirmLabel="Reopen request"
        cancelLabel="Keep closed"
        busy={busy}
        onCancel={() => {
          if (!busy) setConfirmAction(null)
        }}
        onConfirm={() => {
          void onConfirmReopen()
        }}
      >
        <p>
          {Number(commission.offerAmount) > 0
            ? `${requestNumberLabel(commission)} goes back to Awaiting payment with the same offer. The customer is not emailed.`
            : `${requestNumberLabel(commission)} goes back to Needs reply. The customer is not emailed. Send a new offer if they need a heads-up.`}
        </p>
      </ConfirmDialog>
    </>
  )
}

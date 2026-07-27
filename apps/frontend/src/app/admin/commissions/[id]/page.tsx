'use client'

// Commission detail. Accept with CAD offer + message, or decline with message only.
// Data hop: validate then ConfirmDialog then sendCommissionOffer or updateCommissionStatus Reject.
// Claim hop: first successful update assigns the viewer. Unassign returns the request to the inbox.
import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'

import AdminAssignmentCard from '@/components/admin/AdminAssignmentCard'
import AdminResourceDetail, {
  AdminMetaList,
  AdminResourceCard,
  AdminResourceEmpty,
  type AdminMetaItem,
} from '@/components/admin/AdminResourceDetail'
import { CommissionStatusBadge } from '@/components/admin/AdminStatusBadge'
import AiModerateControl from '@/components/admin/AiModerateControl'
import ReferenceImagesBlock from '@/components/artwork/ReferenceImagesBlock'
import { Button } from '@/components/ui/Button'
import CadPriceInput from '@/components/ui/CadPriceInput'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import FormStepReveal from '@/components/ui/FormStepReveal'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import {
  aiCommissionCheck,
  aiCommissionSummary,
  getAuthMe,
  getCommissionById,
  sendCommissionOffer,
  unassignCommission,
  updateCommissionStatus,
} from '@/lib/api'
import { field } from '@/lib/adminResourceMeta'
import { isAssigned, isAssignedToEmail } from '@/lib/assignedAdmin'
import { handleUnauthorizedError, isNotFoundError } from '@/lib/authApiError'
import {
  getJwtEmail,
  getJwtToken,
  getUserRole,
  isSuperAdminRole,
} from '@/lib/auth'
import { parseReferenceFilenames } from '@/lib/commissionReferenceFiles'
import { commissionStatusKind } from '@/lib/commissionStatus'
import { formatPhoneNumber } from '@/lib/formatPhoneNumber'
import { formatBudgetRangeLabel, formatPrice } from '@/lib/formatPrice'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import { useAdminAiEnabled } from '@/hooks/useAdminAiEnabled'
import { parseCommissionDescription } from '@/lib/mappers/commission'
import { paymentActivityValue } from '@/lib/paymentStatus'
import { FieldLimits } from '@/lib/validation/fieldLimits'
import { Placeholders } from '@/lib/copy/placeholders'
import { requestNumberLabel, requestPublicPath } from '@/lib/publicRef'
import type { Commission } from '@/types'

// Which confirm dialog is open before offer or decline.
type ConfirmAction = 'Offer' | 'Reject' | null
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

export default function AdminCommissionDetailPage() {
  const router = useRouter()
  const params = useParams()
  const id = String(params.id ?? '')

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
  const [aiSummary, setAiSummary] = useState<string | null>(null)
  const [aiFlags, setAiFlags] = useState<string[]>([])
  const [aiQuestions, setAiQuestions] = useState<string[]>([])
  const [aiAssistRan, setAiAssistRan] = useState(false)
  const { enabled: aiEnabled, loading: aiSettingsLoading } = useAdminAiEnabled()
  // Offer or Reject confirm. Null means no dialog is open.
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null)
  // Profile name from getAuthMe is required on every offer or decline PATCH.
  const [adminFirstName, setAdminFirstName] = useState('')
  const [adminLastName, setAdminLastName] = useState('')
  const acceptOpen = decision === 'accept'
  const declineOpen = decision === 'decline'

  // Viewer claim checks use JWT email. Super admin can unassign any claim.
  const viewerEmail = getJwtEmail()
  const canSuperUnassign = isSuperAdminRole(getUserRole())

  function clearFieldError(key: keyof DecisionFieldErrors) {
    setFieldErrors((previous) => {
      if (!previous[key]) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  // Detail fetch seeds reply and CAD offer amount from saved record.
  const loadCommission = useCallback(async () => {
    const token = getJwtToken()
    if (!token || !id) return

    setLoading(true)
    setError('')

    try {
      // Parallel load: commission by id plus auth me for admin name on later PATCH.
      const [response, meResponse] = await Promise.all([
        getCommissionById(token, id),
        getAuthMe(token),
      ])
      setCommission(response.data)
      setReply(response.data.adminReply?.trim() ?? '')
      const amount = response.data.offerAmount
      // CAD offer amount becomes a plain number string for CadPriceInput.
      setOfferAmount(
        amount != null && Number.isFinite(Number(amount))
          ? String(amount)
          : '',
      )
      setAdminFirstName(meResponse.data.firstName?.trim() ?? '')
      setAdminLastName(meResponse.data.lastName?.trim() ?? '')
    } catch (err) {
      // Expired JWT clears the session then goes to sign in.
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace('/sign-in'),
        })
      ) {
        return
      }
      // Detail 404 via isNotFoundError. Missing request becomes the empty resource view.
      if (isNotFoundError(err)) {
        setError('Request not found.')
      } else {
        setError('This request did not load. Try again.')
      }
      setCommission(null)
    } finally {
      setLoading(false)
    }
  }, [id, router])

  useEffect(() => {
    void loadCommission()
  }, [loadCommission])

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
    const token = getJwtToken()
    if (!token) return
    // Profile name from getAuthMe is required on every offer or decline PATCH.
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
      // Public SR path goes through gateway to commission-service.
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
        const response = await sendCommissionOffer(token, path, amount, message, admin)
        setCommission(response.data)
        setReply(response.data.adminReply?.trim() ?? message)
        if (response.data.offerAmount != null) {
          setOfferAmount(String(response.data.offerAmount))
        }
      } else {
        // Reject closes the request with message only. No CAD offer is sent.
        // Status hop: updateCommissionStatus Reject then request is closed.
        const response = await updateCommissionStatus(
          token,
          path,
          'Reject',
          message,
          admin,
        )
        setCommission(response.data)
        setReply(response.data.adminReply?.trim() ?? message)
      }
      setConfirmAction(null)
    } catch (err) {
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace('/sign-in'),
        })
      ) {
        return
      }
      setActionError(
        err instanceof Error && err.message
          ? err.message
          : 'Could not send this reply. Try again.',
      )
      setConfirmAction(null)
    } finally {
      setBusy(false)
    }
  }

  // Unassign clears the claim so another admin can update from the shared inbox.
  // SUPER_ADMIN can unassign any claim. Assignee can release their own.
  async function onUnassign() {
    const token = getJwtToken()
    if (!token || !commission) return
    setUnassignBusy(true)
    setActionError('')
    try {
      const response = await unassignCommission(token, requestPublicPath(commission))
      setCommission(response.data)
    } catch (err) {
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace('/sign-in'),
        })
      ) {
        return
      }
      setActionError(
        err instanceof Error ? err.message : 'Request could not be unassigned. Try again.',
      )
    } finally {
      setUnassignBusy(false)
    }
  }

  async function onAiAssist() {
    const token = getJwtToken()
    if (!token || !commission) return
    setAiBusy(true)
    setAiError('')
    setAiSummary(null)
    setAiFlags([])
    setAiQuestions([])
    setAiAssistRan(false)
    try {
      const path = requestPublicPath(commission)
      const [summaryRes, checkRes] = await Promise.all([
        aiCommissionSummary(token, path),
        aiCommissionCheck(token, path),
      ])
      const summary = summaryRes.data.summary?.trim() || null
      const flags = checkRes.data.flaggedFields ?? []
      const questions = checkRes.data.suggestedQuestions ?? []
      setAiSummary(summary)
      setAiFlags(flags)
      setAiQuestions(questions)
      setAiAssistRan(true)
      if (!summary && flags.length === 0 && questions.length === 0) {
        setAiError('AI returned no suggestions for this request.')
      }
    } catch (err) {
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace('/sign-in'),
        })
      ) {
        return
      }
      setAiError(err instanceof Error ? err.message : 'AI assist failed. Try again.')
    } finally {
      setAiBusy(false)
    }
  }

  function insertQuestionsIntoReply() {
    if (aiQuestions.length === 0) return
    const addition = aiQuestions.map((q) => `- ${q}`).join('\n')
    setReply((prev) => (prev.trim() ? `${prev.trim()}\n\n${addition}` : addition))
  }

  if (loading) {
    return <p className="admin-empty">Loading...</p>
  }

  if (error || !commission) {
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
  const assigned = isAssigned(commission)
  // Locked when another admin holds the claim. Viewer cannot offer or decline.
  const lockedOut = assigned && !isAssignedToEmail(commission, viewerEmail)
  // Unassign for the assignee, or for SUPER_ADMIN on any claimed request.
  const canUnassign =
    assigned && (isAssignedToEmail(commission, viewerEmail) || canSuperUnassign)
  const decisionLocked = settled || lockedOut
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
  const customerItems: AdminMetaItem[] = [
    field('First name', commission.firstName),
    field('Last name', commission.lastName),
    field('Email', commission.email),
    field(
      'Phone',
      commission.phone?.trim() ? formatPhoneNumber(commission.phone) : null,
    ),
    field(
      'Fulfillment',
      commission.fulfillmentMethod === 'pickup'
        ? 'Pickup in Calgary'
        : commission.fulfillmentMethod === 'dropoff'
          ? 'Drop-off in Calgary'
          : commission.fulfillmentMethod,
    ),
    field('Address line 1', commission.addressLine1),
    field('Address line 2', commission.addressLine2),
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

  function onDecisionChange(value: string) {
    const next = (value === 'accept' || value === 'decline' ? value : '') as DecisionChoice
    setDecision(next)
    clearFieldError('decision')
    if (next !== 'accept') clearFieldError('offerAmount')
    if (!next) clearFieldError('reply')
    if (actionError) setActionError('')
  }

  const messageField = (id: string) => (
    <Textarea
      label="Message"
      name="adminReply"
      id={id}
      rows={6}
      required
      placeholder={Placeholders.adminReply}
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
      <AdminResourceDetail
        title={requestNumberLabel(commission)}
        lede={`${name} · ${commission.pieceType}`}
        badge={<CommissionStatusBadge status={commission.status} large />}
        error={actionError}
        backHref="/admin/commissions"
        backLabel="Back to requests"
        main={
          <AdminResourceCard title="Project">
            <div className="admin-resource__vision">
              <p className="admin-resource__meta-label">Project vision</p>
              <p className="admin-resource__brief">
                {parsed.vision || 'Not provided'}
              </p>
              {!aiSettingsLoading && aiEnabled ? (
                <AiModerateControl
                  text={[
                    parsed.vision,
                    commission.stylePreferences,
                    commission.colorPreferences,
                    commission.description,
                  ]
                    .map((part) => (part ?? '').trim())
                    .filter(Boolean)
                    .join('\n\n')}
                  label="Check customer message"
                />
              ) : null}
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
            title={settled ? 'Reply sent' : 'Your response'}
            description={
              lockedOut
                ? 'Assigned to another admin. Unassign or ask them to release it before updating.'
                : settled
                  ? undefined
                  : 'Send a short accept (with price) or decline. The customer is emailed when you update this.'
            }
            footer={decisionLocked ? undefined : decisionActions}
          >
            {settled ? (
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
                {!aiSettingsLoading && aiEnabled ? (
                  <div className="ai-assist">
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={aiBusy}
                      onClick={() => void onAiAssist()}
                    >
                      {aiBusy ? 'Thinking…' : 'Summarize & check'}
                    </Button>

                    {aiError ? (
                      <p className="form-field-error" role="alert">
                        <span className="form-field-error__icon" aria-hidden>
                          !
                        </span>
                        <span>{aiError}</span>
                      </p>
                    ) : null}

                    {aiAssistRan && !aiError && !aiSummary && aiFlags.length === 0 && aiQuestions.length === 0 ? (
                      <p className="admin-resource__muted">AI assist unavailable for this request right now.</p>
                    ) : null}

                    {aiSummary ? (
                      <div className="ai-assist__preview">
                        <p className="admin-resource__brief">
                          <strong>Summary:</strong> {aiSummary}
                        </p>
                      </div>
                    ) : null}

                    {aiFlags.length > 0 ? (
                      <div className="ai-assist__preview">
                        <p className="admin-resource__brief">
                          <strong>Missing or vague:</strong> {aiFlags.join(', ')}
                        </p>
                      </div>
                    ) : null}

                    {aiQuestions.length > 0 ? (
                      <div className="ai-assist__preview">
                        <p className="admin-resource__brief">
                          <strong>Suggested questions</strong>
                        </p>
                        <ul className="ai-assist__list">
                          {aiQuestions.map((q) => (
                            <li key={q}>{q}</li>
                          ))}
                        </ul>
                        <Button type="button" variant="secondary" onClick={insertQuestionsIntoReply}>
                          Insert questions into message
                        </Button>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                <Select
                  id="commission-decision"
                  name="decision"
                  label="Decision"
                  required
                  value={decision}
                  onChange={(e) => onDecisionChange(e.target.value)}
                  placeholder="Choose accept or decline"
                  options={[...DECISION_OPTIONS]}
                  hint="Accept includes an offer amount. Decline closes the request."
                  error={fieldErrors.decision}
                />

                <FormStepReveal open={acceptOpen}>
                  {/* CAD offer amount becomes sendCommissionOffer payload after confirm. */}
                  <CadPriceInput
                    label="Offer amount"
                    name="offerAmount"
                    id="commission-offer-amount"
                    required={acceptOpen}
                    value={offerAmount}
                    error={fieldErrors.offerAmount}
                    onValueChange={(amount) => {
                      setOfferAmount(amount)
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
        danger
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
    </>
  )
}

'use client'

// Commission detail. Accept with CAD offer + message, or decline with message only.
import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'

import AdminResourceDetail, {
  AdminMetaList,
  AdminResourceCard,
  AdminResourceEmpty,
  type AdminMetaItem,
} from '@/components/admin/AdminResourceDetail'
import { CommissionStatusBadge } from '@/components/admin/AdminStatusBadge'
import { Button } from '@/components/ui/Button'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import FormStepReveal from '@/components/ui/FormStepReveal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import {
  getCommissionById,
  sendCommissionOffer,
  updateCommissionStatus,
} from '@/lib/api'
import { clearJwtToken, getJwtToken } from '@/lib/auth'
import { commissionStatusKind } from '@/lib/commissionStatus'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import { parseCommissionDescription } from '@/lib/mappers/commission'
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

function formatOfferCad(amount: number): string {
  const label = new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    currencyDisplay: 'narrowSymbol',
  }).format(amount)
  return `${label} CAD`
}

// Always show the field so admins see every customer input slot.
function field(
  label: string,
  value: string | null | undefined,
  options?: { pre?: boolean }
): AdminMetaItem {
  const trimmed = value?.trim()
  return {
    label,
    value: trimmed || 'Not provided',
    pre: Boolean(options?.pre && trimmed),
  }
}

function parseReferenceFilenames(raw?: string): string[] {
  // Comma separated filenames stored inside description blob from submit.
  if (!raw?.trim()) return []
  return raw
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean)
}

// Short extension label for reference thumbnails without a URL.
function referenceExtLabel(filename: string): string {
  const ext = filename.includes('.')
    ? filename.slice(filename.lastIndexOf('.') + 1).trim()
    : ''
  return (ext || 'img').slice(0, 4).toUpperCase()
}

export default function AdminCommissionDetailPage() {
  const router = useRouter()
  const params = useParams()
  const id = String(params.id ?? '')

  const [commission, setCommission] = useState<Commission | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Draft decision, offer amount, and message before confirm.
  const [decision, setDecision] = useState<DecisionChoice>('')
  const [offerAmount, setOfferAmount] = useState('')
  const [reply, setReply] = useState('')
  const [fieldErrors, setFieldErrors] = useState<DecisionFieldErrors>({})
  const [actionError, setActionError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null)
  const acceptOpen = decision === 'accept'
  const declineOpen = decision === 'decline'

  function clearFieldError(key: keyof DecisionFieldErrors) {
    setFieldErrors((previous) => {
      if (!previous[key]) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  // Detail fetch seeds reply and offer amount from saved record.
  const loadCommission = useCallback(async () => {
    const token = getJwtToken()
    if (!token || !id) return

    setLoading(true)
    setError('')

    try {
      const response = await getCommissionById(token, id)
      setCommission(response.data)
      setReply(response.data.adminReply?.trim() ?? '')
      const amount = response.data.offerAmount
      setOfferAmount(
        amount != null && Number.isFinite(Number(amount))
          ? String(amount)
          : '',
      )
    } catch (err) {
      if (err instanceof Error && err.message === 'Unauthorized') {
        clearJwtToken()
        router.replace('/sign-in')
        return
      }
      if (err instanceof Error && err.message === 'Not found') {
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

  async function onConfirmDecision() {
    if (!confirmAction || !commission) return
    const token = getJwtToken()
    if (!token) return

    const message = reply.trim()
    setBusy(true)
    setActionError('')
    setFieldErrors({})
    try {
      const path = requestPublicPath(commission)
      if (confirmAction === 'Offer') {
        const amount = parsedOfferAmount()
        if (amount == null) {
          setFieldErrors({ offerAmount: 'Enter a positive offer amount in CAD.' })
          setConfirmAction(null)
          return
        }
        const response = await sendCommissionOffer(token, path, amount, message)
        setCommission(response.data)
        setReply(response.data.adminReply?.trim() ?? message)
        if (response.data.offerAmount != null) {
          setOfferAmount(String(response.data.offerAmount))
        }
      } else {
        const response = await updateCommissionStatus(
          token,
          path,
          'Reject',
          message,
        )
        setCommission(response.data)
        setReply(response.data.adminReply?.trim() ?? message)
      }
      setConfirmAction(null)
    } catch (err) {
      if (err instanceof Error && err.message === 'Unauthorized') {
        clearJwtToken()
        router.replace('/sign-in')
        return
      }
      setActionError(
        confirmAction === 'Offer'
          ? err instanceof Error && err.message
            ? err.message
            : 'Could not send this reply. Try again.'
          : 'Could not send this reply. Try again.',
      )
      setConfirmAction(null)
    } finally {
      setBusy(false)
    }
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
  // Description blob plus uploaded images fill reference slots for display.
  const parsed = parseCommissionDescription(commission.description)
  const referenceFiles = parseReferenceFilenames(parsed.referenceImages)
  const uploadedImages = commission.images ?? []

  // Show at least three reference slots. Cap at five when images exist.
  const REFERENCE_SLOT_COUNT = Math.max(
    3,
    Math.min(5, uploadedImages.length || referenceFiles.length),
  )
  const referenceSlots = Array.from({ length: REFERENCE_SLOT_COUNT }, (_, index) => {
    const image = uploadedImages[index]
    if (image) {
      return {
        filename: image.originalFilename?.trim() || `Image ${index + 1}`,
        url: image.imageUrl,
      }
    }
    const filename = referenceFiles[index] ?? null
    return filename ? { filename, url: null as string | null } : null
  })

  // Customer contact and fulfillment fields for the aside card.
  const customerItems: AdminMetaItem[] = [
    field('First name', commission.firstName),
    field('Last name', commission.lastName),
    field('Email', commission.email),
    field('Phone', commission.phone),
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
    field('Budget range', commission.budgetRange),
    field('Inspiration', commission.stylePreferences, { pre: true }),
    field('Materials and colours', commission.colorPreferences, { pre: true }),
  ]

  // Created, offer, and paid timestamps for the activity aside card.
  const activityItems: AdminMetaItem[] = [
    field('Submitted', formatRelativeDay(commission.dateCreated)),
    field('Updated', formatRelativeDay(commission.dateUpdated)),
    ...(commission.offerAmount != null
      ? [field('Offer amount', formatOfferCad(Number(commission.offerAmount)))]
      : []),
    ...(commission.offerSentAt
      ? [field('Offer sent', formatRelativeDay(commission.offerSentAt))]
      : []),
    ...(commission.paidAt
      ? [field('Paid', formatRelativeDay(commission.paidAt))]
      : []),
  ]

  const decisionActions = (
    <div className="admin-resource__actions">
      <Button
        type="button"
        variant="primary"
        className="studio-form__submit"
        disabled={busy}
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
          <>
            <AdminResourceCard title="Project">
              <div className="admin-resource__vision">
                <p className="admin-resource__meta-label">Project vision</p>
                <p className="admin-resource__brief">
                  {parsed.vision || 'Not provided'}
                </p>
              </div>
              <AdminMetaList items={projectItems} />
              <div className="admin-resource__refs-block">
                <p className="admin-resource__meta-label">References</p>
                <ul className="admin-resource__refs" aria-label="References">
                  {referenceSlots.map((slot, index) => (
                    <li
                      key={slot ? `${slot.filename}-${index}` : `empty-${index}`}
                      className={
                        slot
                          ? 'admin-resource__ref'
                          : 'admin-resource__ref admin-resource__ref--empty'
                      }
                    >
                      <span className="admin-resource__ref-thumb" aria-hidden>
                        {slot?.url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={slot.url} alt="" />
                        ) : slot ? (
                          referenceExtLabel(slot.filename)
                        ) : (
                          index + 1
                        )}
                      </span>
                      {slot ? (
                        <p className="admin-resource__ref-name">{slot.filename}</p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            </AdminResourceCard>

            <AdminResourceCard
              title={settled ? 'Message sent' : 'Your response'}
              description={
                settled
                  ? undefined
                  : 'Choose accept or decline, then send your reply to the customer.'
              }
              footer={settled ? undefined : decisionActions}
            >
              {settled ? (
                <>
                  {commission.offerAmount != null ? (
                    <p className="admin-resource__brief">
                      Offer: {formatOfferCad(Number(commission.offerAmount))}
                    </p>
                  ) : null}
                  {commission.adminReply ? (
                    <p className="admin-resource__brief">{commission.adminReply}</p>
                  ) : (
                    <p className="admin-resource__muted">No message was recorded.</p>
                  )}
                </>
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
                    hint="Accept sends an offer. Decline closes the request."
                    error={fieldErrors.decision}
                  />

                  <FormStepReveal open={acceptOpen}>
                    <Input
                      label="Offer amount (CAD)"
                      name="offerAmount"
                      id="commission-offer-amount"
                      type="number"
                      inputMode="decimal"
                      min={0.01}
                      step={0.01}
                      required={acceptOpen}
                      value={offerAmount}
                      error={fieldErrors.offerAmount}
                      onChange={(e) => {
                        setOfferAmount(e.target.value)
                        clearFieldError('offerAmount')
                        if (actionError) setActionError('')
                      }}
                      hint="Full price the customer pays to accept and start."
                    />
                    {messageField('commission-reply-accept')}
                  </FormStepReveal>

                  <FormStepReveal open={declineOpen}>
                    {messageField('commission-reply-decline')}
                  </FormStepReveal>
                </div>
              )}
            </AdminResourceCard>
          </>
        }
        aside={
          <>
            <AdminResourceCard title="Customer">
              <AdminMetaList items={customerItems} />
            </AdminResourceCard>
            <AdminResourceCard title="Activity">
              <AdminMetaList items={activityItems} />
            </AdminResourceCard>
          </>
        }
      />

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
          The customer receives your message and offer amount by email.{' '}
          {requestNumberLabel(commission)} will wait for payment
          {parsedOfferAmount() != null
            ? ` of ${formatOfferCad(parsedOfferAmount()!)}`
            : ''}
          .
        </p>
      </ConfirmDialog>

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
          The customer receives your message by email.{' '}
          {requestNumberLabel(commission)} will be closed.
        </p>
      </ConfirmDialog>
    </>
  )
}

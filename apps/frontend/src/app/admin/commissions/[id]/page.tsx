'use client'

// Commission detail. Reply textarea plus Accept or Reject through updateCommissionStatus.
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
import { Textarea } from '@/components/ui/Textarea'
import {
  getCommissionById,
  updateCommissionStatus,
} from '@/lib/api'
import { clearJwtToken, getJwtToken } from '@/lib/auth'
import { commissionStatusKind } from '@/lib/commissionStatus'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import { parseCommissionDescription } from '@/lib/mappers/commission'
import { FieldLimits } from '@/lib/validation/fieldLimits'
import { Placeholders } from '@/lib/copy/placeholders'
import type { Commission } from '@/types'

// Which confirm dialog is open before a status PATCH.
type ConfirmAction = 'Accept' | 'Reject' | null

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

  // Draft admin reply before Accept or Reject is confirmed.
  const [reply, setReply] = useState('')
  const [actionError, setActionError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null)

  // Detail fetch seeds reply box from saved adminReply on gateway record.
  const loadCommission = useCallback(async () => {
    const token = getJwtToken()
    if (!token || !id) return

    setLoading(true)
    setError('')

    try {
      const response = await getCommissionById(token, id)
      setCommission(response.data)
      setReply(response.data.adminReply?.trim() ?? '')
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

  // Open confirm dialog after validating reply length and presence.
  function requestDecision(action: 'Accept' | 'Reject') {
    const message = reply.trim()
    // Reply is required before gateway status transition and customer email.
    if (!message) {
      setActionError('Write a message before accepting or declining.')
      return
    }
    if (message.length > FieldLimits.textLong) {
      setActionError(`Reply must be ${FieldLimits.textLong} characters or fewer.`)
      return
    }
    setActionError('')
    setConfirmAction(action)
  }

  // Single Accept or Reject call with reply. One status transition and one email.
  async function onConfirmDecision() {
    if (!confirmAction || !commission) return
    const token = getJwtToken()
    if (!token) return

    const message = reply.trim()
    setBusy(true)
    setActionError('')
    try {
      // PATCH commission status and adminReply through gateway with JWT.
      const response = await updateCommissionStatus(
        token,
        commission.id,
        confirmAction,
        message,
      )
      setCommission(response.data)
      setReply(response.data.adminReply?.trim() ?? message)
      setConfirmAction(null)
    } catch (err) {
      if (err instanceof Error && err.message === 'Unauthorized') {
        clearJwtToken()
        router.replace('/sign-in')
        return
      }
      setActionError(
        confirmAction === 'Accept'
          ? 'Could not accept this request. Try again.'
          : 'Could not decline this request. Try again.'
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
  // Accepted or closed locks reply editor and shows stored admin message.
  const settled =
    commissionStatusKind(commission.status) === 'accepted' ||
    commissionStatusKind(commission.status) === 'closed'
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
    field('Must-haves & avoid', commission.colorPreferences, { pre: true }),
  ]

  // Created and updated timestamps for the activity aside card.
  const activityItems: AdminMetaItem[] = [
    field('Submitted', formatRelativeDay(commission.dateCreated)),
    field('Updated', formatRelativeDay(commission.dateUpdated)),
  ]

  // Accept and Decline buttons shown only while request is still open.
  const decisionActions = (
    <div className="admin-resource__actions">
      <Button
        type="button"
        variant="secondary"
        className="studio-confirm__confirm--danger"
        disabled={busy}
        onClick={() => requestDecision('Reject')}
      >
        Decline and send reply
      </Button>
      <Button
        type="button"
        variant="primary"
        className="studio-form__submit"
        disabled={busy}
        onClick={() => requestDecision('Accept')}
      >
        {busy ? 'Sending…' : 'Accept and send'}
      </Button>
    </div>
  )

  return (
    <>
      <AdminResourceDetail
        title={`Request #${commission.id}`}
        lede={`${name} · ${commission.pieceType}`}
        badge={<CommissionStatusBadge status={commission.status} large />}
        error={actionError}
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
              title={settled ? 'Message sent' : 'Your message'}
              description={
                settled
                  ? undefined
                  : 'The customer receives an email.'
              }
              footer={settled ? undefined : decisionActions}
            >
              {settled ? (
                commission.adminReply ? (
                  <p className="admin-resource__brief">{commission.adminReply}</p>
                ) : (
                  <p className="admin-resource__muted">No message was recorded.</p>
                )
              ) : (
                <Textarea
                  label="Message"
                  name="adminReply"
                  id="commission-reply"
                  rows={6}
                  placeholder={Placeholders.adminReply}
                  maxLength={FieldLimits.textLong}
                  showCount
                  value={reply}
                  onChange={(e) => {
                    setReply(e.target.value)
                    if (actionError) setActionError('')
                  }}
                />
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
        open={confirmAction === 'Accept'}
        title="Accept this request?"
        confirmLabel="Accept and send"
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
          The customer receives your message by email. Request #
          {commission.id} will be marked accepted.
        </p>
      </ConfirmDialog>

      <ConfirmDialog
        open={confirmAction === 'Reject'}
        title="Decline this request?"
        confirmLabel="Decline and send"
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
          The customer receives your message by email. Request #
          {commission.id} will be closed.
        </p>
      </ConfirmDialog>
    </>
  )
}

'use client'

// Customer commission detail. Pay full offer when status is Awaiting Payment.
// Data hop on load: Bearer then getMyCommissionById then parse brief then cards.
// Data hop on pay: ConfirmDialog then checkoutCommission then Stripe then webhook marks paid.
import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'

import AdminResourceDetail, {
  AdminMetaList,
  AdminResourceCard,
  AdminResourceEmpty,
  type AdminMetaItem,
} from '@/components/admin/AdminResourceDetail'
import { CustomerCommissionStatusBadge } from '@/components/admin/AdminStatusBadge'
import StudioContactCard from '@/components/admin/StudioContactCard'
import ReferenceImagesBlock from '@/components/artwork/ReferenceImagesBlock'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { Button } from '@/components/ui/Button'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import {
  checkoutCommission,
  getMyCommissionById,
} from '@/lib/api'
import { field, meta } from '@/lib/adminResourceMeta'
import { handleUnauthorizedError } from '@/lib/authApiError'
import { getJwtToken } from '@/lib/auth'
import { parseReferenceFilenames } from '@/lib/commissionReferenceFiles'
import { commissionStatusKind } from '@/lib/commissionStatus'
import { contactInfo } from '@/lib/data/contact'
import { formatBudgetRangeLabel, formatPrice } from '@/lib/formatPrice'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import { parseCommissionDescription } from '@/lib/mappers/commission'
import { paymentActivityValue } from '@/lib/paymentStatus'
import { requestNumberLabel, requestPublicPath } from '@/lib/publicRef'
import { fulfillmentMethodLabel } from '@/lib/validation/fulfillment'
import type { Commission } from '@/types'

export default function CustomerCommissionDetailPage() {
  const router = useRouter()
  const params = useParams()
  // Route segment may be a public SR ref or a numeric id.
  const id = String(params.id ?? '')
  const { className: bandClass } = homeSectionAttrs('light')

  const [commission, setCommission] = useState<Commission | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  // Checkout failures stay on this page. Success goes to Stripe or reloads.
  const [payError, setPayError] = useState('')
  const [paying, setPaying] = useState(false)
  const [confirmPay, setConfirmPay] = useState(false)

  // Load via Bearer token then getMyCommissionById. Resource 401 keeps the session.
  const loadCommission = useCallback(async () => {
    const token = getJwtToken()
    if (!token || !id) return

    setLoading(true)
    setError('')

    try {
      const response = await getMyCommissionById(token, id)
      setCommission(response.data)
    } catch (err) {
      if (handleUnauthorizedError(err, { clearSession: false })) {
        setError('This request did not load. Try again.')
        setCommission(null)
        return
      }
      const message = err instanceof Error ? err.message : ''
      if (/not be found|not found/i.test(message)) {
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

  // Pay and accept. checkoutCommission returns checkoutUrl, then browser goes to Stripe.
  async function onPayAndAccept() {
    if (!commission) return
    const token = getJwtToken()
    if (!token) {
      router.replace('/sign-in')
      return
    }

    setPaying(true)
    setPayError('')
    try {
      // Public path id goes to the API so checkout matches the email offer link shape.
      const result = await checkoutCommission(
        token,
        requestPublicPath(commission),
      )
      if (result.checkoutUrl) {
        // Hosted Checkout. Paid status becomes true after the Stripe webhook.
        window.location.assign(result.checkoutUrl)
        return
      }
      // Stub path: paid immediately with no Stripe redirect.
      await loadCommission()
    } catch (err) {
      if (handleUnauthorizedError(err, { clearSession: false })) {
        setPayError('Payment could not start. Try again.')
        return
      }
      const message = err instanceof Error ? err.message : ''
      setPayError(message || 'Payment could not start. Try again.')
    } finally {
      setPaying(false)
      setConfirmPay(false)
    }
  }

  if (loading) {
    return (
      <section className={bandClass}>
        <div className="container-page">
          <p className="admin-empty">Loading…</p>
        </div>
      </section>
    )
  }

  if (error || !commission) {
    return (
      <section className={bandClass}>
        <div className="container-page">
          <AdminResourceEmpty
            subheading="Account"
            title="Request"
            message={error || 'Request not found.'}
            backHref="/account/commissions"
            backLabel="Back to requests"
          />
        </div>
      </section>
    )
  }

  const title = requestNumberLabel(commission)
  // Kind drives offer card title, pay button visibility, and in-progress copy.
  const kind = commissionStatusKind(commission.status)
  const offerReady = kind === 'awaiting-payment'
  const inProgress = kind === 'in-progress'
  const offerAmount =
    commission.offerAmount != null && Number.isFinite(Number(commission.offerAmount))
      ? Number(commission.offerAmount)
      : null
  // Description blob becomes structured fields for vision, environment, and refs.
  const parsed = parseCommissionDescription(commission.description)
  const referenceFiles = parseReferenceFilenames(parsed.referenceImages)
  const uploadedImages = commission.images ?? []
  const REFERENCE_SLOT_COUNT = 3
  // Prefer uploaded image URLs. Fall back to filenames stored in the brief text.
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

  // Project card meta. Empty values are filtered inside field helpers.
  const projectItems: AdminMetaItem[] = [
    field('Piece type', commission.pieceType),
    field('Dimensions', commission.dimensions),
    field('Environment', parsed.environment),
    field('Mounting', parsed.mounting),
    field('Timeline', commission.timeline),
    field('Budget range (your estimate)', formatBudgetRangeLabel(commission.budgetRange)),
    field('Inspiration', commission.stylePreferences, { pre: true }),
    field('Materials and colours', commission.colorPreferences, { pre: true }),
  ]

  const fulfillmentItems = (
    [
      meta('Fulfillment', fulfillmentMethodLabel(commission.fulfillmentMethod)),
      meta('Address line 1', commission.addressLine1),
      meta('Address line 2', commission.addressLine2),
      meta('Notes', commission.fulfillmentNotes, { pre: true }),
    ] as (AdminMetaItem | null)[]
  ).filter((item): item is AdminMetaItem => item != null)

  const activityItems: AdminMetaItem[] = [
    field('Submitted', formatRelativeDay(commission.dateCreated)),
    field('Updated', formatRelativeDay(commission.dateUpdated)),
    ...(offerAmount != null
      ? [field('Offer amount', formatPrice(offerAmount))]
      : []),
    field('Payment', paymentActivityValue(commission.paidAt)),
  ]

  const studioReply = commission.adminReply?.trim()

  // Pay button only when awaiting payment and a finite offer amount exists.
  const offerFooter =
    offerReady && offerAmount != null ? (
      <div className="admin-resource__actions">
        <Button
          type="button"
          variant="primary"
          className="studio-form__submit"
          disabled={paying}
          onClick={() => setConfirmPay(true)}
        >
          {paying ? 'Starting payment…' : `Pay and accept · ${formatPrice(offerAmount)}`}
        </Button>
      </div>
    ) : undefined

  return (
    <section className={bandClass}>
      <div className="container-page">
        <AdminResourceDetail
          subheading="Account"
          title={title}
          lede="Your commission details and initial studio reply."
          badge={<CustomerCommissionStatusBadge status={commission.status} large />}
          error={payError}
          backHref="/account/commissions"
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
                <ReferenceImagesBlock
                  slots={referenceSlots}
                  previewTitle={title}
                  hideWhenEmpty
                />
              </AdminResourceCard>

              <AdminResourceCard
                title={offerReady ? 'Offer ready' : inProgress ? 'Commission started' : 'Studio reply'}
                description={
                  offerReady
                    ? 'Pay the offer amount to accept and start. Follow-up details come by email from the studio contact address.'
                    : inProgress
                      ? `Payment received. Next steps continue by email from ${contactInfo.email}.`
                      : `Initial studio reply appears here when ready. Follow-up is by email from ${contactInfo.email}.`
                }
                footer={offerFooter}
              >
                {offerAmount != null ? (
                  <p className="admin-resource__brief">
                    {inProgress ? 'Paid' : 'Offer'}: {formatPrice(offerAmount)}
                  </p>
                ) : null}
                {studioReply ? (
                  <p className="admin-resource__brief">{studioReply}</p>
                ) : (
                  <p className="admin-resource__muted">No studio reply yet.</p>
                )}
              </AdminResourceCard>
            </>
          }
          aside={
            <>
              <StudioContactCard row={commission} />
              {fulfillmentItems.length > 0 ? (
                <AdminResourceCard title="Fulfillment">
                  <AdminMetaList items={fulfillmentItems} />
                </AdminResourceCard>
              ) : null}
              <AdminResourceCard title="Activity">
                <AdminMetaList items={activityItems} />
              </AdminResourceCard>
            </>
          }
        />
      </div>

      {/* Confirm then checkoutCommission then Stripe. Close blocked while paying. */}
      {offerAmount != null ? (
        <ConfirmDialog
          open={confirmPay}
          title="Pay and accept this offer?"
          confirmLabel={`Pay ${formatPrice(offerAmount)}`}
          cancelLabel="Keep reviewing"
          busy={paying}
          onCancel={() => {
            if (!paying) setConfirmPay(false)
          }}
          onConfirm={() => {
            void onPayAndAccept()
          }}
        >
          <p>
            Continue to Stripe to pay {formatPrice(offerAmount)} for{' '}
            {requestNumberLabel(commission)}. This accepts the studio offer and starts
            your commission.
          </p>
        </ConfirmDialog>
      ) : null}
    </section>
  )
}

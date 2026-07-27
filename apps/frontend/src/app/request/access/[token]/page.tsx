'use client'

// Guest commission track/pay page. Opened from email access-token links (no JWT).
// Data hop on pay: ConfirmDialog then checkoutGuestCommission then Stripe then webhook.
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'next/navigation'

import AdminResourceDetail, {
  AdminMetaList,
  AdminResourceCard,
  AdminResourceEmpty,
  type AdminMetaItem,
} from '@/components/admin/AdminResourceDetail'
import { CustomerCommissionStatusBadge } from '@/components/admin/AdminStatusBadge'
import StudioContactCard from '@/components/admin/StudioContactCard'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { Button } from '@/components/ui/Button'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import {
  checkoutGuestCommission,
  getGuestCommissionByToken,
} from '@/lib/api'
import { field } from '@/lib/adminResourceMeta'
import { commissionStatusKind } from '@/lib/commissionStatus'
import { contactInfo } from '@/lib/data/contact'
import { formatBudgetRangeLabel, formatPrice } from '@/lib/formatPrice'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import { paymentActivityValue } from '@/lib/paymentStatus'
import { requestNumberLabel } from '@/lib/publicRef'
import type { Commission } from '@/types'

export default function GuestCommissionAccessPage() {
  const params = useParams()
  // Opaque token from the email link path segment.
  const accessToken = String(params.token ?? '')
  const { className: bandClass } = homeSectionAttrs('light')

  const [commission, setCommission] = useState<Commission | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [payError, setPayError] = useState('')
  const [paying, setPaying] = useState(false)
  const [confirmPay, setConfirmPay] = useState(false)

  // Load via access token then getGuestCommissionByToken. No Bearer JWT.
  // Email links open this page so guests can track or pay without signing in.
  const loadCommission = useCallback(async () => {
    if (!accessToken) return
    setLoading(true)
    setError('')
    try {
      const response = await getGuestCommissionByToken(accessToken)
      setCommission(response.data)
    } catch (err) {
      const message = err instanceof Error ? err.message : ''
      if (/not be found|not found/i.test(message)) {
        setError('Request not found or this link has expired.')
      } else {
        setError('This request did not load. Try again.')
      }
      setCommission(null)
    } finally {
      setLoading(false)
    }
  }, [accessToken])

  useEffect(() => {
    void loadCommission()
  }, [loadCommission])

  // Pay and accept. Token goes to checkoutGuestCommission, then Stripe when configured.
  async function onPayAndAccept() {
    if (!commission || !accessToken) return
    setPaying(true)
    setPayError('')
    try {
      const result = await checkoutGuestCommission(accessToken)
      if (result.checkoutUrl) {
        // Hosted Checkout. Paid status becomes true after the Stripe webhook.
        window.location.assign(result.checkoutUrl)
        return
      }
      // Stub path: paid immediately with no Stripe redirect.
      await loadCommission()
    } catch (err) {
      setPayError(
        err instanceof Error && err.message
          ? err.message
          : 'Checkout could not start. Try again.',
      )
    } finally {
      setPaying(false)
      setConfirmPay(false)
    }
  }

  if (loading) {
    return (
      <section className={bandClass}>
        <div className="container-page">
          <p className="admin-empty">Loading...</p>
        </div>
      </section>
    )
  }

  if (error || !commission) {
    return (
      <section className={bandClass}>
        <div className="container-page">
          <AdminResourceEmpty
            subheading="Request"
            title="Request"
            message={error || 'Request not found.'}
            backHref="/commission"
            backLabel="Commission form"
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
  const studioReply = commission.adminReply?.trim()

  // Guest view shows a shorter project summary than the signed-in detail page.
  const activityItems: AdminMetaItem[] = [
    field('Submitted', formatRelativeDay(commission.dateCreated)),
    field('Updated', formatRelativeDay(commission.dateUpdated)),
    ...(offerAmount != null
      ? [field('Offer amount', formatPrice(offerAmount))]
      : []),
    field('Payment', paymentActivityValue(commission.paidAt)),
  ]

  const projectItems: AdminMetaItem[] = [
    field('Piece type', commission.pieceType),
    field('Dimensions', commission.dimensions),
    field('Timeline', commission.timeline),
    field('Budget range', formatBudgetRangeLabel(commission.budgetRange)),
  ]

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
          subheading="Request"
          title={title}
          lede="Track your commission from this email link. No account required."
          badge={<CustomerCommissionStatusBadge status={commission.status} large />}
          error={payError}
          backHref="/commission"
          backLabel="Commission form"
          main={
            <>
              <AdminResourceCard title="Project">
                <AdminMetaList items={projectItems} />
              </AdminResourceCard>

              <AdminResourceCard
                title={
                  offerReady
                    ? 'Offer ready'
                    : inProgress
                      ? 'Commission started'
                      : 'Studio reply'
                }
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

              <p className="admin-resource__muted">
                Optional:{' '}
                <Link href="/sign-up" className="admin-resource__back">
                  create an account
                </Link>{' '}
                with this email to see all requests in one place.
              </p>
            </>
          }
          aside={
            <>
              <StudioContactCard row={commission} />
              <AdminResourceCard title="Activity">
                <AdminMetaList items={activityItems} />
              </AdminResourceCard>
            </>
          }
        />
      </div>

      {/* Confirm then checkoutGuestCommission then Stripe. Close blocked while paying. */}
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

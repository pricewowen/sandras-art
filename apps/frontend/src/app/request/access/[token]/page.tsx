'use client'

// Guest commission track/pay page. Opened from email access-token links (no JWT).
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
import { homeSectionAttrs } from '@/components/home/homeBand'
import { Button } from '@/components/ui/Button'
import {
  checkoutGuestCommission,
  getGuestCommissionByToken,
} from '@/lib/api'
import { field } from '@/lib/adminResourceMeta'
import { commissionStatusKind } from '@/lib/commissionStatus'
import { contactInfo } from '@/lib/data/contact'
import { formatOfferCad } from '@/lib/formatCad'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import { paymentActivityValue } from '@/lib/paymentStatus'
import { requestNumberLabel } from '@/lib/publicRef'
import type { Commission } from '@/types'

export default function GuestCommissionAccessPage() {
  const params = useParams()
  const accessToken = String(params.token ?? '')
  const { className: bandClass } = homeSectionAttrs('light')

  const [commission, setCommission] = useState<Commission | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [payError, setPayError] = useState('')
  const [paying, setPaying] = useState(false)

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

  async function onPayAndAccept() {
    if (!commission || !accessToken) return
    setPaying(true)
    setPayError('')
    try {
      const result = await checkoutGuestCommission(accessToken)
      if (result.checkoutUrl) {
        window.location.assign(result.checkoutUrl)
        return
      }
      await loadCommission()
    } catch (err) {
      setPayError(
        err instanceof Error && err.message
          ? err.message
          : 'Checkout could not start. Try again.',
      )
    } finally {
      setPaying(false)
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
  const kind = commissionStatusKind(commission.status)
  const offerReady = kind === 'awaiting-payment'
  const inProgress = kind === 'in-progress'
  const offerAmount =
    commission.offerAmount != null && Number.isFinite(Number(commission.offerAmount))
      ? Number(commission.offerAmount)
      : null
  const studioReply = commission.adminReply?.trim()

  const activityItems: AdminMetaItem[] = [
    field('Submitted', formatRelativeDay(commission.dateCreated)),
    field('Updated', formatRelativeDay(commission.dateUpdated)),
    ...(offerAmount != null
      ? [field('Offer amount', formatOfferCad(offerAmount))]
      : []),
    field('Payment', paymentActivityValue(commission.paidAt)),
  ]

  const projectItems: AdminMetaItem[] = [
    field('Piece type', commission.pieceType),
    field('Dimensions', commission.dimensions),
    field('Timeline', commission.timeline),
    field('Budget range', commission.budgetRange),
  ]

  const offerFooter =
    offerReady && offerAmount != null ? (
      <div className="admin-resource__actions">
        <Button
          type="button"
          variant="primary"
          className="studio-form__submit"
          disabled={paying}
          onClick={() => {
            void onPayAndAccept()
          }}
        >
          {paying ? 'Starting payment…' : `Pay and accept · ${formatOfferCad(offerAmount)}`}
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
                    {inProgress ? 'Paid' : 'Offer'}: {formatOfferCad(offerAmount)}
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
            <AdminResourceCard title="Activity">
              <AdminMetaList items={activityItems} />
            </AdminResourceCard>
          }
        />
      </div>
    </section>
  )
}

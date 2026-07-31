'use client'

// Customer commission detail. Pay full offer when status is Awaiting Payment.
// Load path: getMyCommissionById then HttpOnly cookie via BFF then gateway then commission-service. Not browser Bearer.
// Pay path: ConfirmDialog then checkoutCommission then Stripe then webhook marks paid.
import { useCallback, useEffect, useRef, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'

import { AdminResourceLoading } from '@/components/admin/AdminDeskLoadState'
import { AdminResourceEmpty } from '@/components/admin/AdminResourceDetail'
import CommissionRequestDetailView from '@/components/commission/CommissionRequestDetailView'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { checkoutCommission, getMyCommissionById } from '@/lib/api'
import { handleUnauthorizedError, isNotFoundError, NOT_FOUND_MESSAGE } from '@/lib/auth'
import { requestPublicPath } from '@/lib/refs'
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

  // Guards state updates from a stale load after the route id changes or unmount.
  const cancelledRef = useRef(false)

  // Load via HttpOnly cookie via BFF then getMyCommissionById. Resource 401 keeps the session.
  const loadCommission = useCallback(async () => {
    if (!id) return

    setLoading(true)
    setError('')

    try {
      const response = await getMyCommissionById(id)
      if (cancelledRef.current) return
      setCommission(response.data)
    } catch (err) {
      if (cancelledRef.current) return
      // clearSession false: a resource 401 must not wipe the customer cookie here.
      if (handleUnauthorizedError(err, { clearSession: false })) {
        setError('This request did not load. Try again.')
        setCommission(null)
        return
      }
      setError(isNotFoundError(err) ? `Request ${NOT_FOUND_MESSAGE.toLowerCase()}` : 'This request did not load. Try again.')
      setCommission(null)
    } finally {
      if (!cancelledRef.current) setLoading(false)
    }
  }, [id, router])

  useEffect(() => {
    cancelledRef.current = false
    void loadCommission()
    return () => {
      cancelledRef.current = true
    }
  }, [loadCommission])

  // Pay and accept. checkoutCommission returns checkoutUrl, then browser goes to Stripe.
  // checkoutCommission also uses HttpOnly cookie via BFF, not a browser Bearer header.
  async function onPayAndAccept() {
    if (!commission) return

    setPaying(true)
    setPayError('')
    try {
      // Prefer the public SR path so Stripe success URLs stay stable.
      const result = await checkoutCommission(requestPublicPath(commission))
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
          <AdminResourceLoading
            subheading="Account"
            title="Request"
            backHref="/account/commissions"
            backLabel="Back to requests"
          />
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

  return (
    <CommissionRequestDetailView
      variant="account"
      commission={commission}
      subheading="Account"
      lede="Your commission details and initial studio reply."
      backHref="/account/commissions"
      backLabel="Back to requests"
      payError={payError}
      paying={paying}
      confirmPay={confirmPay}
      onRequestPay={() => setConfirmPay(true)}
      onConfirmPay={() => void onPayAndAccept()}
      onCancelConfirm={() => setConfirmPay(false)}
    />
  )
}

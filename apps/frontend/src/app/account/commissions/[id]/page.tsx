'use client'

// Customer commission detail. Pay full offer when status is Awaiting Payment.
// Data hop on load: Bearer then getMyCommissionById then parse brief then cards.
// Data hop on pay: ConfirmDialog then checkoutCommission then Stripe then webhook marks paid.
import { useCallback, useEffect, useRef, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'

import { AdminResourceLoading } from '@/components/admin/AdminDeskLoadState'
import { AdminResourceEmpty } from '@/components/admin/AdminResourceDetail'
import CommissionRequestDetailView from '@/components/commission/CommissionRequestDetailView'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { checkoutCommission, getMyCommissionById } from '@/lib/api'
import { handleUnauthorizedError, isNotFoundError, NOT_FOUND_MESSAGE } from '@/lib/authApiError'
import { getJwtToken } from '@/lib/auth'
import { requestPublicPath } from '@/lib/publicRef'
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

  // Load via Bearer token then getMyCommissionById. Resource 401 keeps the session.
  const loadCommission = useCallback(async () => {
    const token = getJwtToken()
    if (!token || !id) return

    setLoading(true)
    setError('')

    try {
      const response = await getMyCommissionById(token, id)
      if (cancelledRef.current) return
      setCommission(response.data)
    } catch (err) {
      if (cancelledRef.current) return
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

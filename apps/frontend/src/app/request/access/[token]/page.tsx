'use client'

import { userFacingError } from '@/lib/errors/userFacingMessage'

// Guest commission track/pay page. Opened from email access-token links (no JWT).
// Load hop: opaque path token, then getGuestCommissionByToken through the gateway to commission-service.
// Pay hop: ConfirmDialog, then checkoutGuestCommission, then Stripe Hosted Checkout when configured.
// Paid becomes true after the Stripe webhook. This page does not mark paid itself.
import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'next/navigation'

import { AdminResourceLoading } from '@/components/admin/AdminDeskLoadState'
import { AdminResourceEmpty } from '@/components/admin/AdminResourceDetail'
import CommissionRequestDetailView from '@/components/commission/CommissionRequestDetailView'
import { homeSectionAttrs } from '@/components/home/homeBand'
import {
  checkoutGuestCommission,
  getGuestCommissionByToken,
} from '@/lib/api'
import { isNotFoundError } from '@/lib/auth'
import type { Commission } from '@/types'

export default function GuestCommissionAccessPage() {
  const params = useParams()
  // Opaque token from the email link path segment. Not a session cookie.
  const accessToken = String(params.token ?? '')
  const { className: bandClass } = homeSectionAttrs('light')

  const [commission, setCommission] = useState<Commission | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [payError, setPayError] = useState('')
  const [paying, setPaying] = useState(false)
  const [confirmPay, setConfirmPay] = useState(false)

  // Load via access token. No Bearer JWT. Expired or unknown tokens surface as not found.
  const loadCommission = useCallback(async (signal?: { cancelled: boolean }) => {
    if (!accessToken) return
    setLoading(true)
    setError('')
    try {
      const response = await getGuestCommissionByToken(accessToken)
      if (signal?.cancelled) return
      setCommission(response.data)
    } catch (err) {
      if (signal?.cancelled) return
      setError(
        isNotFoundError(err)
          ? 'Request not found or this link has expired.'
          : 'This request did not load. Try again.',
      )
      setCommission(null)
    } finally {
      if (!signal?.cancelled) setLoading(false)
    }
  }, [accessToken])

  useEffect(() => {
    const signal = { cancelled: false }
    void loadCommission(signal)
    return () => {
      signal.cancelled = true
    }
  }, [loadCommission])

  // Pay and accept. Token goes to checkoutGuestCommission on commission-service, then Stripe.
  async function onPayAndAccept() {
    if (!commission || !accessToken) return
    setPaying(true)
    setPayError('')
    try {
      const result = await checkoutGuestCommission(accessToken)
      if (result.checkoutUrl) {
        // Hosted Checkout. Soft success/cancel return pages do not finalize payment.
        window.location.assign(result.checkoutUrl)
        return
      }
      // Stub path when Stripe is not configured. Paid immediately with no redirect.
      await loadCommission()
    } catch (err) {
      setPayError(
        userFacingError(err, 'Checkout could not start. Try again.'),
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
          {/* Guest token load in flight. No JWT. */}
          <AdminResourceLoading
            subheading="Request"
            title="Request"
            backHref="/commission"
            backLabel="Commission form"
          />
        </div>
      </section>
    )
  }

  if (error || !commission) {
    return (
      <section className={bandClass}>
        <div className="container-page">
          {/* Soft empty. Expired tokens surface as not found from commission-service. */}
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

  // Presentational detail only. Pay handlers stay here so guest checkout can use the path token.
  return (
    <CommissionRequestDetailView
      variant="guest"
      commission={commission}
      subheading="Request"
      lede="Track your commission from this email link. No account required."
      backHref="/commission"
      backLabel="Commission form"
      payError={payError}
      paying={paying}
      confirmPay={confirmPay}
      onRequestPay={() => setConfirmPay(true)}
      onConfirmPay={() => void onPayAndAccept()}
      onCancelConfirm={() => setConfirmPay(false)}
    />
  )
}
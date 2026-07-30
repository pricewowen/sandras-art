'use client'

// Guest order status page. Opened from email access-token links (no JWT).
// Data hop: opaque path token, then getGuestOrderByToken through the gateway to order-service.
// Paid status was set earlier by the Stripe webhook. This page is read-only track/fulfillment.
import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'next/navigation'

import { AdminResourceLoading } from '@/components/admin/AdminDeskLoadState'
import { AdminResourceEmpty } from '@/components/admin/AdminResourceDetail'
import { homeSectionAttrs } from '@/components/home/homeBand'
import OrderDetailView from '@/components/orders/OrderDetailView'
import { getGuestOrderByToken } from '@/lib/api'
import { isNotFoundError } from '@/lib/auth'
import type { ShopOrder } from '@/types'

export default function GuestOrderAccessPage() {
  const params = useParams()
  // Opaque token from the email link path segment. Not a session cookie.
  const accessToken = String(params.token ?? '')
  const { className: bandClass } = homeSectionAttrs('light')

  const [order, setOrder] = useState<ShopOrder | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Load via access token. No Bearer JWT. Expired or unknown tokens surface as not found.
  const loadOrder = useCallback(async (signal?: { cancelled: boolean }) => {
    if (!accessToken) return
    setLoading(true)
    setError('')
    try {
      const response = await getGuestOrderByToken(accessToken)
      if (signal?.cancelled) return
      setOrder(response.data)
    } catch (err) {
      if (signal?.cancelled) return
      setError(
        isNotFoundError(err)
          ? 'Order not found or this link has expired.'
          : 'This order did not load. Try again.',
      )
      setOrder(null)
    } finally {
      if (!signal?.cancelled) setLoading(false)
    }
  }, [accessToken])

  useEffect(() => {
    const signal = { cancelled: false }
    void loadOrder(signal)
    return () => {
      signal.cancelled = true
    }
  }, [loadOrder])

  if (loading) {
    return (
      <section className={bandClass}>
        <div className="container-page">
          {/* Guest token load in flight. No JWT. */}
          <AdminResourceLoading
            subheading="Order"
            title="Order"
            backHref="/shop"
            backLabel="Back to shop"
          />
        </div>
      </section>
    )
  }

  if (error || !order) {
    return (
      <section className={bandClass}>
        <div className="container-page">
          {/* Soft empty. Expired tokens surface as not found from order-service. */}
          <AdminResourceEmpty
            subheading="Order"
            title="Order"
            message={error || 'Order not found.'}
            backHref="/shop"
            backLabel="Back to shop"
          />
        </div>
      </section>
    )
  }

  // Guest variant hides account-only links. No pay CTA on shop orders here.
  return (
    <OrderDetailView
      variant="guest"
      order={order}
      subheading="Order"
      lede="Track fulfillment from this email link. No account required."
      backHref="/shop"
      backLabel="Back to shop"
    />
  )
}

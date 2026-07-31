'use client'

// Read-only customer order detail. Fulfillment and status only, no admin edits.
// Data hop: Bearer then getMyOrderById then meta cards. Paid status already set by the Stripe webhook.
import { useCallback, useEffect, useRef, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'

import { AdminResourceLoading } from '@/components/admin/AdminDeskLoadState'
import { AdminResourceEmpty } from '@/components/admin/AdminResourceDetail'
import { homeSectionAttrs } from '@/components/home/homeBand'
import OrderDetailView from '@/components/orders/OrderDetailView'
import { getMyOrderById } from '@/lib/api'
import { handleUnauthorizedError, isNotFoundError } from '@/lib/authApiError'
import { getJwtToken } from '@/lib/auth'
import type { ShopOrder } from '@/types'

export default function CustomerOrderDetailPage() {
  const router = useRouter()
  const params = useParams()
  // Route segment may be a public SO ref or a numeric id.
  const id = String(params.id ?? '')
  const { className: bandClass } = homeSectionAttrs('light')

  const [order, setOrder] = useState<ShopOrder | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Guards state updates from a stale load after the route id changes or unmount.
  const cancelledRef = useRef(false)

  // Load via Bearer token then getMyOrderById. Resource 401 keeps the session.
  const loadOrder = useCallback(async () => {
    const token = getJwtToken()
    if (!token || !id) return

    setLoading(true)
    setError('')

    try {
      const response = await getMyOrderById(token, id)
      if (cancelledRef.current) return
      setOrder(response.data)
    } catch (err) {
      if (cancelledRef.current) return
      // Resource 401 must not wipe the customer session (admin desk still clears).
      if (handleUnauthorizedError(err, { clearSession: false })) {
        setError('This order did not load. Try again.')
        setOrder(null)
        return
      }
      setError(isNotFoundError(err) ? 'Order not found.' : 'This order did not load. Try again.')
      setOrder(null)
    } finally {
      if (!cancelledRef.current) setLoading(false)
    }
  }, [id, router])

  useEffect(() => {
    cancelledRef.current = false
    void loadOrder()
    return () => {
      cancelledRef.current = true
    }
  }, [loadOrder])

  if (loading) {
    return (
      <section className={bandClass}>
        <div className="container-page">
          <AdminResourceLoading
            subheading="Account"
            title="Order"
            backHref="/account/orders"
            backLabel="Back to orders"
          />
        </div>
      </section>
    )
  }

  if (error || !order) {
    return (
      <section className={bandClass}>
        <div className="container-page">
          <AdminResourceEmpty
            subheading="Account"
            title="Order"
            message={error || 'Order not found.'}
            backHref="/account/orders"
            backLabel="Back to orders"
          />
        </div>
      </section>
    )
  }

  return (
    <OrderDetailView
      variant="account"
      order={order}
      subheading="Account"
      lede="Purchase details and fulfillment status."
      backHref="/account/orders"
      backLabel="Back to orders"
    />
  )
}

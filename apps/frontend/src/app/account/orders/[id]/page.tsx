'use client'

// Read-only customer order detail. Fulfillment and status only, no admin edits.
// Data hop: Bearer then getMyOrderById then meta cards. Paid status already set by the Stripe webhook.
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'

import AdminResourceDetail, {
  AdminMetaList,
  AdminResourceCard,
  AdminResourceEmpty,
  type AdminMetaItem,
} from '@/components/admin/AdminResourceDetail'
import { CustomerOrderStatusBadge } from '@/components/admin/AdminStatusBadge'
import StudioContactCard from '@/components/admin/StudioContactCard'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { getMyOrderById } from '@/lib/api'
import { meta, pieceTitle } from '@/lib/adminResourceMeta'
import { handleUnauthorizedError } from '@/lib/authApiError'
import { getJwtToken } from '@/lib/auth'
import { formatPrice } from '@/lib/formatPrice'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import { paymentActivityValue } from '@/lib/paymentStatus'
import { orderNumberLabel } from '@/lib/publicRef'
import { fulfillmentMethodLabel } from '@/lib/validation/fulfillment'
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

  // Load via Bearer token then getMyOrderById. Resource 401 keeps the session.
  const loadOrder = useCallback(async () => {
    const token = getJwtToken()
    if (!token || !id) return

    setLoading(true)
    setError('')

    try {
      const response = await getMyOrderById(token, id)
      setOrder(response.data)
    } catch (err) {
      // Resource 401 must not wipe the customer session (admin desk still clears).
      if (handleUnauthorizedError(err, { clearSession: false })) {
        setError('This order did not load. Try again.')
        setOrder(null)
        return
      }
      const message = err instanceof Error ? err.message : ''
      if (/not be found|not found/i.test(message)) {
        setError('Order not found.')
      } else {
        setError('This order did not load. Try again.')
      }
      setOrder(null)
    } finally {
      setLoading(false)
    }
  }, [id, router])

  useEffect(() => {
    void loadOrder()
  }, [loadOrder])

  if (loading) {
    return (
      <section className={bandClass}>
        <div className="container-page">
          <p className="admin-empty">Loading…</p>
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

  const title = orderNumberLabel(order)
  const piece = pieceTitle(order)
  // Piece links to shop detail when artworkId is present. meta() drops empty rows.
  const orderItems = (
    [
      {
        label: 'Piece',
        value: order.artworkId ? (
          <Link href={`/shop/${order.artworkId}`}>{piece}</Link>
        ) : (
          piece
        ),
      },
      { label: 'Total', value: formatPrice(Number(order.totalAmount)) },
      meta('Fulfillment', fulfillmentMethodLabel(order.fulfillmentMethod)),
      meta('Address line 1', order.addressLine1),
      meta('Address line 2', order.addressLine2),
      meta('Notes', order.fulfillmentNotes),
    ] as (AdminMetaItem | null)[]
  ).filter((item): item is AdminMetaItem => item != null)

  // Dates and payment activity from the order row after checkout and webhook.
  const activityItems = (
    [
      order.dateCreated
        ? { label: 'Placed', value: formatRelativeDay(order.dateCreated) }
        : null,
      order.dateUpdated
        ? { label: 'Updated', value: formatRelativeDay(order.dateUpdated) }
        : null,
      { label: 'Payment', value: paymentActivityValue(order.paidAt) },
    ] as (AdminMetaItem | null)[]
  ).filter((item): item is AdminMetaItem => item != null)

  return (
    <section className={bandClass}>
      <div className="container-page">
        <AdminResourceDetail
          subheading="Account"
          title={title}
          lede="Purchase details and fulfillment status."
          badge={<CustomerOrderStatusBadge status={order.status} large />}
          backHref="/account/orders"
          backLabel="Back to orders"
          main={
            <AdminResourceCard title="Order">
              <AdminMetaList items={orderItems} />
            </AdminResourceCard>
          }
          aside={
            <>
              <StudioContactCard row={order} />
              <AdminResourceCard title="Activity">
                <AdminMetaList items={activityItems} />
              </AdminResourceCard>
            </>
          }
        />
      </div>
    </section>
  )
}

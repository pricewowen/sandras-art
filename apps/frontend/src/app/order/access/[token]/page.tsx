'use client'

// Guest order status page. Opened from email access-token links (no JWT).
// Data hop: access token then getGuestOrderByToken. Paid status set by the Stripe webhook.
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'next/navigation'

import AdminResourceDetail, {
  AdminMetaList,
  AdminResourceCard,
  AdminResourceEmpty,
  type AdminMetaItem,
} from '@/components/admin/AdminResourceDetail'
import { CustomerOrderStatusBadge } from '@/components/admin/AdminStatusBadge'
import StudioContactCard from '@/components/admin/StudioContactCard'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { getGuestOrderByToken } from '@/lib/api'
import { meta, pieceTitle } from '@/lib/adminResourceMeta'
import { formatPrice } from '@/lib/formatPrice'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import { paymentActivityValue } from '@/lib/paymentStatus'
import { orderNumberLabel } from '@/lib/publicRef'
import { fulfillmentMethodLabel } from '@/lib/validation/fulfillment'
import type { ShopOrder } from '@/types'

export default function GuestOrderAccessPage() {
  const params = useParams()
  // Opaque token from the email link path segment.
  const accessToken = String(params.token ?? '')
  const { className: bandClass } = homeSectionAttrs('light')

  const [order, setOrder] = useState<ShopOrder | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Load via access token then getGuestOrderByToken. No Bearer JWT.
  // Email links open this page so guests can track fulfillment without signing in.
  const loadOrder = useCallback(async () => {
    if (!accessToken) return
    setLoading(true)
    setError('')
    try {
      const response = await getGuestOrderByToken(accessToken)
      setOrder(response.data)
    } catch (err) {
      const message = err instanceof Error ? err.message : ''
      if (/not be found|not found/i.test(message)) {
        setError('Order not found or this link has expired.')
      } else {
        setError('This order did not load. Try again.')
      }
      setOrder(null)
    } finally {
      setLoading(false)
    }
  }, [accessToken])

  useEffect(() => {
    void loadOrder()
  }, [loadOrder])

  if (loading) {
    return (
      <section className={bandClass}>
        <div className="container-page">
          <p className="admin-empty">Loading...</p>
        </div>
      </section>
    )
  }

  if (error || !order) {
    return (
      <section className={bandClass}>
        <div className="container-page">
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

  const title = orderNumberLabel(order)
  const price = formatPrice(Number(order.totalAmount))

  // meta() drops empty fulfillment rows. Guest view has no shop piece link.
  const orderItems = (
    [
      meta('Piece', pieceTitle(order)),
      meta('Total', price),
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
          subheading="Order"
          title={title}
          lede="Track fulfillment from this email link. No account required."
          badge={<CustomerOrderStatusBadge status={order.status} large />}
          backHref="/shop"
          backLabel="Back to shop"
          main={
            <>
              <AdminResourceCard title="Order">
                <AdminMetaList items={orderItems} />
              </AdminResourceCard>
              <p className="admin-resource__muted">
                Optional:{' '}
                <Link href="/sign-up" className="admin-resource__back">
                  create an account
                </Link>{' '}
                with this email to see all orders in one place.
              </p>
            </>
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

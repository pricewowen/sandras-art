'use client'

// Read-only customer order detail. Fulfillment and status only, no admin edits.
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'

import AdminResourceDetail, {
  AdminMetaList,
  AdminResourceCard,
  AdminResourceEmpty,
  type AdminMetaItem,
} from '@/components/admin/AdminResourceDetail'
import { CustomerOrderStatusBadge } from '@/components/admin/AdminStatusBadge'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { getMyOrderById } from '@/lib/api'
import { clearJwtToken, getJwtToken } from '@/lib/auth'
import { formatPrice } from '@/lib/formatPrice'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import { orderNumberLabel } from '@/lib/publicRef'
import { fulfillmentMethodLabel } from '@/lib/validation/fulfillment'
import type { ShopOrder } from '@/types'

function meta(
  label: string,
  value: string | null | undefined,
): AdminMetaItem | null {
  const trimmed = value?.trim()
  if (!trimmed) return null
  return { label, value: trimmed }
}

function orderTitle(order: ShopOrder): string {
  const title = order.artworkTitle?.trim().replace(/^"|"$/g, '')
  return title || 'Shop order'
}

export default function CustomerOrderDetailPage() {
  const router = useRouter()
  const params = useParams()
  const id = String(params.id ?? '')
  const { className: bandClass } = homeSectionAttrs('light')

  const [order, setOrder] = useState<ShopOrder | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadOrder = useCallback(async () => {
    const token = getJwtToken()
    if (!token || !id) return

    setLoading(true)
    setError('')

    try {
      const response = await getMyOrderById(token, id)
      setOrder(response.data)
    } catch (err) {
      const message = err instanceof Error ? err.message : ''
      if (/^unauthorized$/i.test(message)) {
        clearJwtToken()
        router.replace('/sign-in')
        return
      }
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

  const title = orderTitle(order)
  const number = orderNumberLabel(order)
  const orderItems = (
    [
      { label: 'Order number', value: number },
      {
        label: 'Piece',
        value: order.artworkId ? (
          <Link href={`/shop/${order.artworkId}`}>{title}</Link>
        ) : (
          title
        ),
      },
      { label: 'Total', value: formatPrice(Number(order.totalAmount)) },
      meta('Fulfillment', fulfillmentMethodLabel(order.fulfillmentMethod)),
      meta('Address line 1', order.addressLine1),
      meta('Address line 2', order.addressLine2),
      meta('Notes', order.fulfillmentNotes),
    ] as (AdminMetaItem | null)[]
  ).filter((item): item is AdminMetaItem => item != null)

  const activityItems = (
    [
      order.dateCreated
        ? { label: 'Placed', value: formatRelativeDay(order.dateCreated) }
        : null,
      order.dateUpdated
        ? { label: 'Updated', value: formatRelativeDay(order.dateUpdated) }
        : null,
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
            <AdminResourceCard title="Activity">
              <AdminMetaList items={activityItems} />
            </AdminResourceCard>
          }
        />
      </div>
    </section>
  )
}

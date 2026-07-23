'use client'

// Signed-in customer shop order list. Desk rows link to read-only detail.
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

import AdminRowOpenArrow from '@/components/admin/AdminRowOpenArrow'
import { OrderStatusBadge } from '@/components/admin/AdminStatusBadge'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { getMyOrders } from '@/lib/api'
import { clearJwtToken, getJwtToken } from '@/lib/auth'
import { formatPrice } from '@/lib/formatPrice'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import { orderStatusLabel } from '@/lib/orderStatus'
import { fulfillmentMethodLabel } from '@/lib/validation/fulfillment'
import type { ShopOrder } from '@/types'

function orderTitle(order: ShopOrder): string {
  const title = order.artworkTitle?.trim().replace(/^"|"$/g, '')
  return title || 'Shop order'
}

export default function CustomerOrdersPage() {
  const router = useRouter()
  const { className: bandClass } = homeSectionAttrs('light')
  const [items, setItems] = useState<ShopOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const token = getJwtToken()
    if (!token) {
      setError('You need to sign in again.')
      setLoading(false)
      return
    }

    let cancelled = false
    void (async () => {
      try {
        const response = await getMyOrders(token)
        if (cancelled) return
        if (response.success === false) {
          setError(response.message?.trim() || 'Your orders did not load. Try again.')
          setItems([])
          return
        }
        setItems(response.data ?? [])
        setError(null)
      } catch (err) {
        if (cancelled) return
        const message = err instanceof Error ? err.message : 'Your orders did not load. Try again.'
        if (/^unauthorized$/i.test(message)) {
          clearJwtToken()
          router.replace('/sign-in')
          return
        }
        setError(message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [router])

  return (
    <section className={bandClass}>
      <div className="container-page page-intro">
        <p className="subheading">Account</p>
        <h1 className="page-intro__title font-display">Your orders</h1>
        <p className="page-intro__lede">Shop purchases and fulfillment status.</p>

        {loading ? (
          <p className="admin-empty" aria-live="polite">
            Loading orders…
          </p>
        ) : null}

        {error ? (
          <p className="form-field-error" role="alert">
            <span className="form-field-error__icon" aria-hidden>
              !
            </span>
            <span>{error}</span>
          </p>
        ) : null}

        {!loading && !error && items.length === 0 ? (
          <p className="admin-empty">No orders yet.</p>
        ) : null}

        {!loading && !error && items.length > 0 ? (
          <ul className="admin-desk-list">
            {items.map((order) => {
              const title = orderTitle(order)
              const price = formatPrice(Number(order.totalAmount))
              const secondary = [
                price,
                fulfillmentMethodLabel(order.fulfillmentMethod),
                formatRelativeDay(order.dateCreated),
              ]
                .map((value) => value?.trim())
                .filter((value): value is string => Boolean(value))
                .join(' · ')

              return (
                <li key={order.id}>
                  <Link
                    href={`/account/orders/${order.id}`}
                    className="admin-desk-row admin-desk-row--plain"
                    aria-label={`View order ${title}, ${orderStatusLabel(order.status)}`}
                  >
                    <div className="admin-desk-row__meta">
                      <div className="admin-desk-row__primary">
                        <p className="admin-desk-row__title font-display">{title}</p>
                        {secondary ? (
                          <p className="admin-desk-row__detail">{secondary}</p>
                        ) : null}
                      </div>
                    </div>
                    <div className="admin-desk-row__actions">
                      <OrderStatusBadge status={order.status} />
                      <AdminRowOpenArrow />
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        ) : null}
      </div>
    </section>
  )
}

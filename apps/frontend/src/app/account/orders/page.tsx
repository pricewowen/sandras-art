'use client'

// Signed-in customer list of shop orders from getMyOrders after Stripe checkout.
import { useEffect, useState } from 'react'

import { OrderStatusBadge } from '@/components/admin/AdminStatusBadge'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { getMyOrders } from '@/lib/api'
import { clearJwtToken, getJwtToken } from '@/lib/auth'
import { formatPrice } from '@/lib/formatPrice'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import type { ShopOrder } from '@/types'
import { useRouter } from 'next/navigation'

export default function CustomerOrdersPage() {
  const router = useRouter()
  const { className: bandClass } = homeSectionAttrs('light')
  const [items, setItems] = useState<ShopOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch the signed-in customer order list on mount.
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
        if (/unauthorized/i.test(message)) {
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
      <div className="container-page page-intro account-list">
        <p className="subheading">Account</p>
        <h1 className="page-intro__title font-display">Your orders</h1>
        <p className="page-intro__lede">
          Your shop purchases.
        </p>

        {loading ? (
          <p className="account-list__hint" aria-live="polite">
            Loading orders…
          </p>
        ) : null}

        {error ? (
          <p className="account-list__error" role="alert">
            {error}
          </p>
        ) : null}

        {!loading && !error && items.length === 0 ? (
          <p className="account-list__empty">
            No orders yet.
          </p>
        ) : null}

        {!loading && !error && items.length > 0 ? (
          <ul className="account-list__rows">
            {items.map((order) => {
              const price = formatPrice(Number(order.totalAmount))
              return (
                <li key={order.id} className="account-list__row">
                  <div className="account-list__meta">
                    <p className="account-list__title font-display">
                      {order.artworkTitle?.trim() || `Order #${order.id}`}
                    </p>
                    <p className="account-list__detail">
                      {[price, formatRelativeDay(order.dateCreated)].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </li>
              )
            })}
          </ul>
        ) : null}
      </div>
    </section>
  )
}

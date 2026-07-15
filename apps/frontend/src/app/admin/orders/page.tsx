'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

import { getOrders } from '@/lib/api'
import { clearJwtToken, getJwtToken } from '@/lib/auth'
import { formatPrice } from '@/lib/formatPrice'
import {
  isOpenOrderStatus,
  orderStatusBadgeClass,
  orderStatusLabel,
} from '@/lib/orderStatus'
import type { ShopOrder } from '@/types'

export default function AdminOrdersPage() {
  const router = useRouter()
  const [orders, setOrders] = useState<ShopOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  const loadOrders = useCallback(async () => {
    const token = getJwtToken()
    if (!token) return

    setLoading(true)
    setError('')

    try {
      const response = await getOrders(token)
      setOrders(response.data ?? [])
    } catch (err) {
      if (err instanceof Error && err.message === 'Unauthorized') {
        clearJwtToken()
        router.replace('/sign-in')
        return
      }
      setError("We couldn't load shop orders right now. Please try again.")
      setOrders([])
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    void loadOrders()
  }, [loadOrders, retryCount])

  if (loading) {
    return <p className="admin-empty">Loading...</p>
  }

  return (
    <div>
      <header className="page-intro">
        <p className="subheading">Studio desk</p>
        <h1 className="page-intro__title font-display">Orders</h1>
        <p className="page-intro__lede">
          Purchases from the shop — pack, ship, and mark complete.
        </p>
      </header>

      {error ? (
        <div className="admin-error-block" role="alert">
          <p className="admin-notice">{error}</p>
          <button
            type="button"
            className="browse-empty__action"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try again
          </button>
        </div>
      ) : null}

      <div className="admin-portfolio-list">
        {orders.map((order) => {
          const open = isOpenOrderStatus(order.status)
          const name =
            `${order.firstName} ${order.lastName}`.trim() || 'Customer'
          const details = [order.city, formatPrice(Number(order.totalAmount))]
            .map((value) => value?.trim())
            .filter((value): value is string => Boolean(value))

          return (
            <Link
              key={order.id}
              href={`/admin/orders/${order.id}`}
              className={`admin-commission-row ${
                open
                  ? 'admin-commission-row--unresolved'
                  : 'admin-commission-row--resolved'
              }`}
            >
              <div className="admin-commission-row__content">
                <p className="admin-portfolio-row__title">{name}</p>
                <p className="admin-portfolio-row__detail">
                  {order.artworkTitle}
                  {details.map((detail) => (
                    <span key={detail}>
                      {' · '}
                      {detail}
                    </span>
                  ))}
                </p>
              </div>

              <span
                className={`admin-commission-row__status ${orderStatusBadgeClass(order.status)}`}
              >
                {orderStatusLabel(order.status)}
              </span>
            </Link>
          )
        })}

        {orders.length === 0 && !error ? (
          <p className="admin-empty">No shop orders yet.</p>
        ) : null}
      </div>
    </div>
  )
}

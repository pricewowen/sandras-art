'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'

import { getOrderById } from '@/lib/api'
import { clearJwtToken, getJwtToken } from '@/lib/auth'
import { formatPrice } from '@/lib/formatPrice'
import { orderStatusBadgeClass, orderStatusLabel } from '@/lib/orderStatus'
import type { ShopOrder } from '@/types'

export default function AdminOrderDetailPage() {
  const router = useRouter()
  const params = useParams()
  const id = String(params.id ?? '')

  const [order, setOrder] = useState<ShopOrder | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadOrder = useCallback(async () => {
    const token = getJwtToken()
    if (!token || !id) return

    setLoading(true)
    setError('')

    try {
      const response = await getOrderById(token, id)
      setOrder(response.data)
    } catch (err) {
      if (err instanceof Error && err.message === 'Unauthorized') {
        clearJwtToken()
        router.replace('/sign-in')
        return
      }
      if (err instanceof Error && err.message === 'Not found') {
        setError('Order not found.')
      } else {
        setError("We couldn't load this order. Please try again.")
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
    return <p className="admin-empty">Loading...</p>
  }

  if (error || !order) {
    return (
      <div>
        <header className="page-intro">
          <p className="subheading">Studio desk</p>
          <h1 className="page-intro__title font-display">Order</h1>
          <p className="page-intro__lede">{error || 'Order not found.'}</p>
        </header>
        <Link href="/admin/orders" className="browse-empty__action">
          Back to orders
        </Link>
      </div>
    )
  }

  const name = `${order.firstName} ${order.lastName}`.trim()

  return (
    <div>
      <header className="page-intro">
        <p className="subheading">Studio desk</p>
        <h1 className="page-intro__title font-display">Order #{order.id}</h1>
        <p className="page-intro__lede">
          Shop purchase of {order.artworkTitle}.
        </p>
        <span className={orderStatusBadgeClass(order.status, true)}>
          {orderStatusLabel(order.status)}
        </span>
      </header>

      <dl className="admin-order-detail">
        <div>
          <dt>Customer</dt>
          <dd>{name}</dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd>{order.email}</dd>
        </div>
        {order.phone ? (
          <div>
            <dt>Phone</dt>
            <dd>{order.phone}</dd>
          </div>
        ) : null}
        {order.city ? (
          <div>
            <dt>City</dt>
            <dd>{order.city}</dd>
          </div>
        ) : null}
        {order.shippingAddress ? (
          <div>
            <dt>Shipping</dt>
            <dd>{order.shippingAddress}</dd>
          </div>
        ) : null}
        <div>
          <dt>Piece</dt>
          <dd>{order.artworkTitle}</dd>
        </div>
        <div>
          <dt>Total</dt>
          <dd>{formatPrice(Number(order.totalAmount))}</dd>
        </div>
      </dl>

      <p style={{ marginTop: 24 }}>
        <Link href="/admin/orders" className="browse-empty__action">
          Back to orders
        </Link>
      </p>
    </div>
  )
}

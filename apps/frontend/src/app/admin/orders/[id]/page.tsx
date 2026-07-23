'use client'

// Order detail. Fulfillment status select PATCH through updateOrderStatus with JWT.
import Link from 'next/link'
import { FormEvent, useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'

import AdminResourceDetail, {
  AdminMetaList,
  AdminResourceCard,
  AdminResourceEmpty,
  type AdminMetaItem,
} from '@/components/admin/AdminResourceDetail'
import { OrderStatusBadge } from '@/components/admin/AdminStatusBadge'
import { Button } from '@/components/ui/Button'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { Select } from '@/components/ui/Select'
import { getOrderById, updateOrderStatus } from '@/lib/api'
import { clearJwtToken, getJwtToken } from '@/lib/auth'
import { formatPrice } from '@/lib/formatPrice'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import { orderStatusLabel } from '@/lib/orderStatus'
import { orderNumberLabel, orderPublicPath } from '@/lib/publicRef'
import type { ShopOrder } from '@/types'

// Allowed fulfillment statuses stored on the shop order record.
const ORDER_STATUSES = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
] as const

// Select options use human labels from orderStatus helpers.
const STATUS_OPTIONS = ORDER_STATUSES.map((status) => ({
  value: status,
  label: orderStatusLabel(status),
}))

// Build a meta row only when the value is non-empty after trim.
function meta(
  label: string,
  value: string | null | undefined
): AdminMetaItem | null {
  const trimmed = value?.trim()
  if (!trimmed) return null
  return { label, value: trimmed }
}

export default function AdminOrderDetailPage() {
  const router = useRouter()
  const params = useParams()
  const id = String(params.id ?? '')

  const [order, setOrder] = useState<ShopOrder | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Draft status from the select before PATCH is applied.
  const [nextStatus, setNextStatus] = useState<string>('Pending')
  const [actionError, setActionError] = useState('')
  const [statusBusy, setStatusBusy] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)

  // Detail fetch also seeds fulfillment status select from gateway record.
  const loadOrder = useCallback(async () => {
    const token = getJwtToken()
    if (!token || !id) return

    setLoading(true)
    setError('')

    try {
      const response = await getOrderById(token, id)
      setOrder(response.data)
      setNextStatus(response.data.status)
    } catch (err) {
      if (err instanceof Error && err.message === 'Unauthorized') {
        clearJwtToken()
        router.replace('/sign-in')
        return
      }
      if (err instanceof Error && err.message === 'Not found') {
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

  // Status PATCH refreshes local order state from gateway response body.
  async function applyStatus(status: string) {
    const token = getJwtToken()
    if (!token || !order) return

    setStatusBusy(true)
    setActionError('')
    try {
      const response = await updateOrderStatus(token, orderPublicPath(order), status)
      setOrder(response.data)
      setNextStatus(response.data.status)
      setConfirmCancel(false)
    } catch (err) {
      if (err instanceof Error && err.message === 'Unauthorized') {
        clearJwtToken()
        router.replace('/sign-in')
        return
      }
      setActionError('Status could not be updated. Try again.')
      setConfirmCancel(false)
    } finally {
      setStatusBusy(false)
    }
  }

  // Cancelled goes through confirm dialog before the same updateOrderStatus path.
  function onSubmitStatus(event: FormEvent) {
    event.preventDefault()
    if (!order) return
    if (nextStatus === order.status) {
      setActionError('Pick a different status to update.')
      return
    }
    if (nextStatus === 'Cancelled') {
      setConfirmCancel(true)
      return
    }
    void applyStatus(nextStatus)
  }

  if (loading) {
    return <p className="admin-empty">Loading...</p>
  }

  if (error || !order) {
    return (
      <AdminResourceEmpty
        title="Order"
        message={error || 'Order not found.'}
        backHref="/admin/orders"
        backLabel="Back to orders"
      />
    )
  }

  const name = `${order.firstName} ${order.lastName}`.trim()

  // Line items and fulfillment details for the main order card.
  const orderItems = (
    [
      {
        label: 'Piece',
        value: (
          <Link href={`/shop/${order.artworkId}`}>{order.artworkTitle}</Link>
        ),
      },
      { label: 'Total', value: formatPrice(Number(order.totalAmount)) },
      meta(
        'Fulfillment',
        order.fulfillmentMethod === 'pickup'
          ? 'Pickup in Calgary'
          : order.fulfillmentMethod === 'dropoff'
            ? 'Drop-off in Calgary'
            : order.fulfillmentMethod,
      ),
      meta('Address line 1', order.addressLine1),
      meta('Address line 2', order.addressLine2),
      meta('Notes', order.fulfillmentNotes),
    ] as (AdminMetaItem | null)[]
  ).filter((item): item is AdminMetaItem => item != null)

  // Buyer contact fields for the aside customer card.
  const customerItems = (
    [
      { label: 'Name', value: name },
      { label: 'Email', value: order.email },
      meta('Phone', order.phone),
    ] as (AdminMetaItem | null)[]
  ).filter((item): item is AdminMetaItem => item != null)

  // Placed and updated timestamps when present on the record.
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
    <>
      <AdminResourceDetail
        title={orderNumberLabel(order)}
        lede={`Purchase of ${order.artworkTitle}`}
        badge={<OrderStatusBadge status={order.status} large />}
        error={actionError}
        backHref="/admin/orders"
        backLabel="Back to orders"
        main={
          <>
            <AdminResourceCard title="Order">
              <AdminMetaList items={orderItems} />
            </AdminResourceCard>

            <AdminResourceCard
              title="Fulfillment"
              description="Update packing, pickup, drop-off, and delivery status."
              footer={
                <Button
                  type="submit"
                  form="order-status-form"
                  variant="primary"
                  className="studio-form__submit"
                  disabled={statusBusy || nextStatus === order.status}
                >
                  {statusBusy ? 'Updating…' : 'Update status'}
                </Button>
              }
            >
              <form id="order-status-form" onSubmit={onSubmitStatus}>
                <Select
                  label="Status"
                  name="orderStatus"
                  id="order-status"
                  value={nextStatus}
                  options={STATUS_OPTIONS}
                  onChange={(e) => {
                    setNextStatus(e.target.value)
                    setActionError('')
                  }}
                />
              </form>
            </AdminResourceCard>
          </>
        }
        aside={
          <>
            <AdminResourceCard title="Customer">
              <AdminMetaList items={customerItems} />
            </AdminResourceCard>
            {activityItems.length > 0 ? (
              <AdminResourceCard title="Activity">
                <AdminMetaList items={activityItems} />
              </AdminResourceCard>
            ) : null}
          </>
        }
      />

      <ConfirmDialog
        open={confirmCancel}
        title="Cancel this order?"
        confirmLabel="Cancel order"
        cancelLabel="Keep order"
        danger
        busy={statusBusy}
        onCancel={() => {
          if (!statusBusy) setConfirmCancel(false)
        }}
        onConfirm={() => {
          void applyStatus('Cancelled')
        }}
      >
        <p>
          Mark {orderNumberLabel(order)} as cancelled. It will remain in the orders list
          under Cancelled.
        </p>
      </ConfirmDialog>
    </>
  )
}

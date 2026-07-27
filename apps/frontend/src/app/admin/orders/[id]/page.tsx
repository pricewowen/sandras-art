'use client'

// Order detail. Fulfillment status select PATCH through updateOrderStatus with JWT.
// Data hop: status select then ConfirmDialog then updateOrderStatus then customer email.
// Claim hop: first successful status update assigns the viewer. Unassign clears the claim.
import { FormEvent, useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'

import AdminAssignmentCard from '@/components/admin/AdminAssignmentCard'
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
import {
  getAuthMe,
  getOrderById,
  unassignOrder,
  updateOrderStatus,
} from '@/lib/api'
import { meta } from '@/lib/adminResourceMeta'
import { isAssigned, isAssignedToEmail } from '@/lib/assignedAdmin'
import { handleUnauthorizedError, isNotFoundError } from '@/lib/authApiError'
import {
  getJwtEmail,
  getJwtToken,
  getUserRole,
  isSuperAdminRole,
} from '@/lib/auth'
import { formatPhoneNumber } from '@/lib/formatPhoneNumber'
import { formatPrice } from '@/lib/formatPrice'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import { orderStatusLabel } from '@/lib/orderStatus'
import { paymentActivityValue } from '@/lib/paymentStatus'
import { orderNumberLabel, orderPublicPath } from '@/lib/publicRef'
import type { ShopOrder } from '@/types'

// Allowed fulfillment statuses stored on the shop order record.
const ORDER_STATUSES = [
  'Pending',
  'Preparing',
  'Ready',
  'Completed',
  'Cancelled',
] as const

// Select options use human labels from orderStatus helpers.
const STATUS_OPTIONS = ORDER_STATUSES.map((status) => ({
  value: status,
  label: orderStatusLabel(status),
}))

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
  const [unassignBusy, setUnassignBusy] = useState(false)
  // Confirm holds the chosen status until Update status ConfirmDialog runs.
  const [confirmStatus, setConfirmStatus] = useState<string | null>(null)
  // Profile name from getAuthMe is required on every status PATCH.
  const [adminFirstName, setAdminFirstName] = useState('')
  const [adminLastName, setAdminLastName] = useState('')

  const viewerEmail = getJwtEmail()
  const canSuperUnassign = isSuperAdminRole(getUserRole())

  // Detail fetch also seeds fulfillment status select from gateway record.
  const loadOrder = useCallback(async () => {
    const token = getJwtToken()
    if (!token || !id) return

    setLoading(true)
    setError('')

    try {
      // Parallel load: order by id plus auth me for admin name on later PATCH.
      // getOrderById accepts public SO path or numeric id from the route segment.
      const [orderResponse, meResponse] = await Promise.all([
        getOrderById(token, id),
        getAuthMe(token),
      ])
      setOrder(orderResponse.data)
      // Seed the fulfillment select from the gateway status field.
      setNextStatus(orderResponse.data.status)
      // Profile name is required on every status PATCH that claims or updates.
      setAdminFirstName(meResponse.data.firstName?.trim() ?? '')
      setAdminLastName(meResponse.data.lastName?.trim() ?? '')
    } catch (err) {
      // Expired JWT clears the session then goes to sign in.
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace('/sign-in'),
        })
      ) {
        return
      }
      // Detail 404 via isNotFoundError. Missing order becomes the empty resource view.
      if (isNotFoundError(err)) {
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
  // First successful update also claims the order for the viewer when unassigned.
  // Claim hop: updateOrderStatus then order-service assigns viewer email on first write.
  async function applyStatus(status: string) {
    const token = getJwtToken()
    if (!token || !order) return
    // Profile name from getAuthMe is required on every status PATCH.
    if (!adminFirstName || !adminLastName) {
      setActionError('Your profile name is required before updating. Check Account settings.')
      return
    }

    setStatusBusy(true)
    setActionError('')
    try {
      // Public SO path goes through gateway. Customer is emailed after a successful status change.
      const response = await updateOrderStatus(token, orderPublicPath(order), status, {
        firstName: adminFirstName,
        lastName: adminLastName,
      })
      // Response body becomes the new local order, including any new assignee claim.
      setOrder(response.data)
      setNextStatus(response.data.status)
      setConfirmStatus(null)
    } catch (err) {
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace('/sign-in'),
        })
      ) {
        return
      }
      setActionError(
        err instanceof Error ? err.message : 'Status could not be updated. Try again.',
      )
      setConfirmStatus(null)
    } finally {
      setStatusBusy(false)
    }
  }

  // Unassign clears the claim so another admin can update fulfillment.
  // SUPER_ADMIN can unassign any claim. Assignee can release their own.
  async function onUnassign() {
    const token = getJwtToken()
    if (!token || !order) return
    setUnassignBusy(true)
    setActionError('')
    try {
      const response = await unassignOrder(token, orderPublicPath(order))
      setOrder(response.data)
    } catch (err) {
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace('/sign-in'),
        })
      ) {
        return
      }
      setActionError(
        err instanceof Error ? err.message : 'Order could not be unassigned. Try again.',
      )
    } finally {
      setUnassignBusy(false)
    }
  }

  // Every status change goes through confirm (customer is emailed).
  function onSubmitStatus(event: FormEvent) {
    event.preventDefault()
    if (!order) return
    if (nextStatus === order.status) {
      setActionError('Pick a different status to update.')
      return
    }
    setConfirmStatus(nextStatus)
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
  const assigned = isAssigned(order)
  // Locked when another admin holds the claim. Viewer cannot change status.
  const lockedOut = assigned && !isAssignedToEmail(order, viewerEmail)
  // Unassign for the assignee, or for SUPER_ADMIN on any claimed order.
  const canUnassign =
    assigned && (isAssignedToEmail(order, viewerEmail) || canSuperUnassign)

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
      meta(
        'Phone',
        order.phone?.trim() ? formatPhoneNumber(order.phone) : null,
      ),
    ] as (AdminMetaItem | null)[]
  ).filter((item): item is AdminMetaItem => item != null)

  // Placed, updated, and payment status for the activity aside.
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
    <>
      <AdminResourceDetail
        title={orderNumberLabel(order)}
        lede={`Purchase of ${order.artworkTitle}`}
        badge={<OrderStatusBadge status={order.status} large />}
        error={actionError}
        backHref="/admin/orders"
        backLabel="Back to orders"
        main={
          <AdminResourceCard title="Order">
            <AdminMetaList items={orderItems} />
          </AdminResourceCard>
        }
        actions={
          <AdminResourceCard
            title="Fulfillment"
            description={
              lockedOut
                ? 'Assigned to another admin. Unassign or ask them to release it before updating.'
                : 'Update packing, pickup, drop-off, and delivery status. The customer is emailed when you update this.'
            }
            footer={
              <Button
                type="submit"
                form="order-status-form"
                variant="primary"
                className="studio-form__submit"
                disabled={
                  lockedOut ||
                  statusBusy ||
                  nextStatus === order.status
                }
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
                disabled={lockedOut || statusBusy}
                onChange={(e) => {
                  setNextStatus(e.target.value)
                  setActionError('')
                }}
              />
            </form>
          </AdminResourceCard>
        }
        aside={
          <>
            <AdminAssignmentCard
              row={order}
              viewerEmail={viewerEmail}
              canUnassign={canUnassign}
              resourceLabel={orderNumberLabel(order)}
              busy={unassignBusy}
              onUnassign={() => onUnassign()}
            />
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

      {/* Danger confirm for Cancelled. Remains in list under Cancelled after PATCH. */}
      <ConfirmDialog
        open={confirmStatus === 'Cancelled'}
        title="Cancel this order?"
        confirmLabel="Cancel order"
        cancelLabel="Keep order"
        danger
        busy={statusBusy}
        onCancel={() => {
          if (!statusBusy) setConfirmStatus(null)
        }}
        onConfirm={() => {
          void applyStatus('Cancelled')
        }}
      >
        <p>
          Mark {orderNumberLabel(order)} as cancelled. It will remain in the orders list
          under Cancelled. The customer will be emailed.
        </p>
      </ConfirmDialog>

      {/* Confirm then updateOrderStatus for non-cancelled fulfillment hops. */}
      <ConfirmDialog
        open={confirmStatus != null && confirmStatus !== 'Cancelled'}
        title="Update this order?"
        confirmLabel="Update status"
        cancelLabel="Keep reviewing"
        busy={statusBusy}
        onCancel={() => {
          if (!statusBusy) setConfirmStatus(null)
        }}
        onConfirm={() => {
          if (confirmStatus) void applyStatus(confirmStatus)
        }}
      >
        <p>
          Set {orderNumberLabel(order)} to {orderStatusLabel(confirmStatus)}. The customer
          will be emailed.
        </p>
      </ConfirmDialog>
    </>
  )
}

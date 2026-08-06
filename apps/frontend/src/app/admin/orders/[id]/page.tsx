'use client'

// Order detail. Fulfillment status select PATCH through updateOrderStatus with JWT via BFF.
// Data hop: status select then ConfirmDialog then updateOrderStatus then customer email.
// Claim hop: first successful status update assigns the viewer. Unassign clears the claim.
// AuthGate already required ADMIN. handleAdminUnauthorized clears the HttpOnly JWT on 401.

import { userFacingError } from '@/lib/errors/userFacingMessage'

import { FormEvent, useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'

import AdminAssignmentCard from '@/components/admin/AdminAssignmentCard'
import { AdminResourceLoading } from '@/components/admin/AdminDeskLoadState'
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
import { useAuth } from '@/hooks/useAuth'
import {
  adminNameFromAuthMe,
  getAdminClaimState,
  handleAdminUnauthorized,
  meta,
} from '@/lib/admin'
import { isForbiddenError, isNotFoundError } from '@/lib/auth'
import { formatPhoneNumber, formatPrice, formatRelativeDay } from '@/lib/format'
import { orderStatusLabel, paymentActivityValue } from '@/lib/status'
import { orderNumberLabel, orderPublicPath } from '@/lib/refs'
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

// AdminOrderDetailPage component or type for this screen.
export default function AdminOrderDetailPage() {
  const router = useRouter()
  const params = useParams()
  const id = String(params.id ?? '')
  const { email: viewerAuthEmail, role: viewerRole } = useAuth()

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

  // Parallel BFF loads: order detail plus getAuthMe for the PATCH name stamp.
  const loadOrder = useCallback(async (signal?: { cancelled: boolean }) => {
    if (!id) return

    setLoading(true)
    setError('')

    // Stay on the loading shell when claim-forbidden redirects so the empty state never flashes.
    let stayLoading = false
    try {
      const [orderResponse, meResponse] = await Promise.all([
        getOrderById(id),
        getAuthMe(),
      ])
      if (signal?.cancelled) return
      setOrder(orderResponse.data)
      setNextStatus(orderResponse.data.status)
      const adminName = adminNameFromAuthMe(meResponse.data)
      setAdminFirstName(adminName.firstName)
      setAdminLastName(adminName.lastName)
    } catch (err) {
      if (signal?.cancelled) return
      // 401 clears session then /sign-in. Soft empty for not-found or other failures.
      if (handleAdminUnauthorized(err, router)) {
        stayLoading = true
        return
      }
      // Claim view gate: another admin holds the row. Bounce to the orders list.
      if (isForbiddenError(err)) {
        stayLoading = true
        router.replace('/admin/orders')
        return
      }
      if (isNotFoundError(err)) {
        setError('Order not found.')
      } else {
        setError('This order did not load. Try again.')
      }
      setOrder(null)
    } finally {
      if (!signal?.cancelled && !stayLoading) setLoading(false)
    }
  }, [id, router])

  useEffect(() => {
    const signal = { cancelled: false }
    void loadOrder(signal)
    return () => {
      signal.cancelled = true
    }
  }, [loadOrder])

  // Client-side claim gate after load. Wait for session so SUPER_ADMIN is not bounced early.
  useEffect(() => {
    if (loading || !order) return
    if (!viewerAuthEmail || viewerRole == null) return
    const { canViewDetail } = getAdminClaimState(order, {
      email: viewerAuthEmail,
      role: viewerRole,
    })
    if (!canViewDetail) {
      router.replace('/admin/orders')
    }
  }, [loading, order, viewerAuthEmail, viewerRole, router])

  // Status PATCH refreshes local order state from BFF response body.
  // First successful update also claims the order for the viewer when unassigned.
  // Claim hop: updateOrderStatus then order-service assigns viewer email on first write.
  async function applyStatus(status: string) {
    if (!order) return
    if (!adminFirstName || !adminLastName) {
      setActionError('Your profile name is required before updating. Check Account settings.')
      return
    }

    setStatusBusy(true)
    setActionError('')
    try {
      // Public SO path goes through /api/v1 BFF. Customer is emailed after a successful status change.
      const response = await updateOrderStatus(orderPublicPath(order), status, {
        firstName: adminFirstName,
        lastName: adminLastName,
      })
      // Response body becomes the new local order, including any new assignee claim.
      setOrder(response.data)
      setNextStatus(response.data.status)
      setConfirmStatus(null)
    } catch (err) {
      // Expired JWT clears session. Other errors stay soft in actionError.
      if (handleAdminUnauthorized(err, router)) {
        return
      }
      setActionError(
        userFacingError(err, 'Status could not be updated. Try again.'),
      )
      setConfirmStatus(null)
    } finally {
      setStatusBusy(false)
    }
  }

  // Unassign clears the claim so another admin can update fulfillment.
  // SUPER_ADMIN can unassign any claim. Assignee can release their own.
  async function onUnassign() {
    if (!order) return
    setUnassignBusy(true)
    setActionError('')
    try {
      const response = await unassignOrder(orderPublicPath(order))
      setOrder(response.data)
    } catch (err) {
      // Same clear-session rule as status PATCH on unauthorized.
      if (handleAdminUnauthorized(err, router)) {
        return
      }
      setActionError(
        userFacingError(err, 'Order could not be unassigned. Try again.'),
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

  // Viewer claim state for gates. Computed before early returns so redirect can hide detail.
  const claimState = order
    ? getAdminClaimState(order, {
        email: viewerAuthEmail,
        role: viewerRole,
      })
    : null
  // Non-super lockedOut: show loading while replace fires instead of a grayed detail page.
  const redirectingAway = Boolean(order && claimState && !claimState.canViewDetail)

  if (loading || redirectingAway) {
    return (
      <AdminResourceLoading
        title="Order"
        backHref="/admin/orders"
        backLabel="Back to orders"
      />
    )
  }

  if (error || !order || !claimState) {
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
  // Viewer claim state: lockedOut blocks status updates, canUnassign gates the assignment card.
  // SUPER_ADMIN lockedOut can still view (and unassign); non-super was redirected above.
  const { viewerEmail, lockedOut, canUnassign } = claimState

  // Line items and fulfillment details for the main order card.
  // Address lines pair, then fulfillment + notes, for the 2-col meta grid.
  const orderItems = (
    [
      {
        label: 'Piece',
        value: (
          <Link href={`/shop/${order.artworkId}`}>{order.artworkTitle}</Link>
        ),
      },
      { label: 'Total', value: formatPrice(Number(order.totalAmount)) },
      meta('Address line 1', order.addressLine1),
      meta('Address line 2', order.addressLine2),
      meta(
        'Fulfillment',
        order.fulfillmentMethod === 'pickup'
          ? 'Pickup in Calgary'
          : order.fulfillmentMethod === 'dropoff'
            ? 'Drop-off in Calgary'
            : order.fulfillmentMethod,
      ),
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

      {/* Confirm for Cancelled. Remains in list under Cancelled after PATCH. */}
      <ConfirmDialog
        open={confirmStatus === 'Cancelled'}
        title="Cancel this order?"
        confirmLabel="Cancel order"
        cancelLabel="Keep order"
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

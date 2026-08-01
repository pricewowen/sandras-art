'use client'

// Shared presentational detail for a single shop order.
// Used by the signed-in account page and the guest email access-token page.
// Data loading and auth stay in the page. This component only renders.
// Account loads with JWT. Guest loads via getGuestOrderByToken and an opaque email link token.
// Order rows come from order-service via the gateway after Stripe checkout and webhook.
import Link from 'next/link'

import AdminResourceDetail, {
  AdminMetaList,
  AdminResourceCard,
  type AdminMetaItem,
} from '@/components/admin/AdminResourceDetail'
import { CustomerOrderStatusBadge } from '@/components/admin/AdminStatusBadge'
import StudioContactCard from '@/components/admin/StudioContactCard'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { meta, pieceTitle, followUpEmail } from '@/lib/admin'
import { formatPrice } from '@/lib/format'
import { formatRelativeDay } from '@/lib/format'
import { orderStatusKind } from '@/lib/status'
import { paymentActivityValue } from '@/lib/status'
import { orderNumberLabel } from '@/lib/refs'
import { fulfillmentMethodLabel, studioPickupAddress } from '@/lib/validation/fulfillment'
import type { ShopOrder } from '@/types'

type OrderDetailViewProps = {
  // account: signed-in customer detail page. guest: email access-token track page.
  variant: 'account' | 'guest'
  order: ShopOrder
  subheading: string
  lede: string
  backHref: string
  backLabel: string
}

export default function OrderDetailView({
  variant,
  order,
  subheading,
  lede,
  backHref,
  backLabel,
}: OrderDetailViewProps) {
  const isAccount = variant === 'account'
  const { className: bandClass } = homeSectionAttrs('light')

  const title = orderNumberLabel(order)
  const piece = pieceTitle(order)
  // Prefer assigned admin email when claimed; otherwise public studio inbox.
  const studioEmail = followUpEmail(order)

  // Shop orders are created after Stripe pays. paidAt gates the confirmation card.
  const isPaid = Boolean(order.paidAt?.trim())
  // Cancelled rows keep history but skip the "next steps by email" confirmation card.
  const isCancelled = orderStatusKind(order.status) === 'cancelled'
  const paidAmount =
    order.totalAmount != null && Number.isFinite(Number(order.totalAmount))
      ? Number(order.totalAmount)
      : null

  // Account piece links to the shop detail when artworkId is present. Guest view has no link.
  const orderItems = (
    [
      {
        label: 'Piece',
        value:
          isAccount && order.artworkId ? (
            <Link href={`/shop/${order.artworkId}`}>{piece}</Link>
          ) : (
            piece
          ),
      },
      { label: 'Total', value: formatPrice(Number(order.totalAmount)) },
      meta('Fulfillment', fulfillmentMethodLabel(order.fulfillmentMethod)),
      order.fulfillmentMethod === 'pickup'
        ? meta('Pickup address', studioPickupAddress())
        : null,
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
          subheading={subheading}
          title={title}
          lede={lede}
          badge={<CustomerOrderStatusBadge status={order.status} large />}
          backHref={backHref}
          backLabel={backLabel}
          main={
            <>
              {/* Line items and fulfillment from the shop order row after checkout webhook. */}
              <AdminResourceCard title="Order">
                <AdminMetaList items={orderItems} />
              </AdminResourceCard>

              {/* Mirrors the commission "started" card. Shop has no admin reply or pay CTA. */}
              {isPaid && !isCancelled && paidAmount != null ? (
                <AdminResourceCard
                  title="Order confirmed"
                  description={`If you have any questions, email ${studioEmail}.`}
                >
                  <p className="admin-resource__brief">
                    Paid: {formatPrice(paidAmount)}
                  </p>
                </AdminResourceCard>
              ) : null}

              {!isAccount ? (
                <p className="admin-resource__muted">
                  Optional:{' '}
                  <Link href="/sign-up" className="admin-resource__back">
                    create an account
                  </Link>{' '}
                  with this email to see all orders in one place.
                </p>
              ) : null}
            </>
          }
          aside={
            <>
              <StudioContactCard row={order} />
              {/* paidAt and status timestamps from order-service after Stripe webhook. */}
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

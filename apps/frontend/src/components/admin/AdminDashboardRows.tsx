// Desk home row and footer pieces shared by the dashboard recent lists.
// Rows link into admin detail pages. Status badges map gateway strings to pips.
// Parent dashboard already loaded commissions and orders through the BFF session.
import Link from 'next/link'

import {
  CommissionStatusBadge,
  OrderStatusBadge,
} from '@/components/admin/AdminStatusBadge'
import { formatBudgetRangeLabel, formatPrice } from '@/lib/format'
import { formatRelativeDay } from '@/lib/format'
import { commissionStatusLabel } from '@/lib/status'
import { orderStatusLabel } from '@/lib/status'
import {
  orderNumberLabel,
  orderPublicPath,
  requestNumberLabel,
  requestPublicPath,
} from '@/lib/refs'
import { fulfillmentMethodLabel } from '@/lib/validation/fulfillment'
import type { Commission, ShopOrder } from '@/types'

export function CommissionRow({ commission }: { commission: Commission }) {
  // Fallback labels when gateway fields are blank so the row still reads clearly.
  const status = commission.status?.trim() || 'New'
  const piece = commission.pieceType?.trim() || 'Commission inquiry'
  // Fulfillment, budget, and timeline come from the commission row already loaded via BFF.
  // requestPublicPath becomes the detail URL segment for /admin/commissions/[id].
  const details = [
    fulfillmentMethodLabel(commission.fulfillmentMethod),
    formatBudgetRangeLabel(commission.budgetRange),
    commission.timeline,
  ]
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value))
  const name = `${commission.firstName} ${commission.lastName}`.trim() || 'Request'

  return (
    <li>
      {/* Link goes to admin commission detail for offer or decline under the admin JWT. */}
      <Link
        href={`/admin/commissions/${requestPublicPath(commission)}`}
        className="admin-dash-request"
        aria-label={`View ${requestNumberLabel(commission)} from ${name}, ${commissionStatusLabel(status)}`}
      >
        <div className="admin-dash-request__content">
          <p className="admin-dash-request__name">{requestNumberLabel(commission)}</p>
          <p className="admin-dash-request__meta">
            <span className="admin-dash-request__piece">{name}</span>
            <span className="admin-dash-request__detail">
              <span className="admin-dash-request__sep" aria-hidden>
                ·
              </span>
              {piece}
            </span>
            {details.map((detail) => (
              <span key={detail} className="admin-dash-request__detail">
                <span className="admin-dash-request__sep" aria-hidden>
                  ·
                </span>
                {detail}
              </span>
            ))}
          </p>
        </div>
        <div className="admin-dash-request__aside">
          <CommissionStatusBadge status={status} />
          <span className="admin-dash-request__time">
            {formatRelativeDay(commission.dateCreated)}
          </span>
        </div>
      </Link>
    </li>
  )
}

export function OrderRow({ order }: { order: ShopOrder }) {
  // Fallback labels when gateway fields are blank so the row still reads clearly.
  const status = order.status?.trim() || 'Pending'
  const piece = order.artworkTitle?.trim() || 'Shop piece'
  // Fulfillment method and CAD total from the order row already loaded via BFF.
  // orderPublicPath becomes the detail URL segment for /admin/orders/[id].
  const details = [
    fulfillmentMethodLabel(order.fulfillmentMethod),
    formatPrice(Number(order.totalAmount)),
  ]
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value))
  const name = `${order.firstName} ${order.lastName}`.trim() || 'Customer'

  return (
    <li>
      {/* Link goes to admin order detail for fulfillment status PATCH under the admin JWT. */}
      <Link
        href={`/admin/orders/${orderPublicPath(order)}`}
        className="admin-dash-request"
        aria-label={`View ${orderNumberLabel(order)} from ${name}, ${orderStatusLabel(status)}`}
      >
        <div className="admin-dash-request__content">
          <p className="admin-dash-request__name">{orderNumberLabel(order)}</p>
          <p className="admin-dash-request__meta">
            <span className="admin-dash-request__piece">{name}</span>
            <span className="admin-dash-request__detail">
              <span className="admin-dash-request__sep" aria-hidden>
                ·
              </span>
              {piece}
            </span>
            {details.map((detail) => (
              <span key={detail} className="admin-dash-request__detail">
                <span className="admin-dash-request__sep" aria-hidden>
                  ·
                </span>
                {detail}
              </span>
            ))}
          </p>
        </div>
        <div className="admin-dash-request__aside">
          <OrderStatusBadge status={status} />
          <span className="admin-dash-request__time">
            {formatRelativeDay(order.dateCreated)}
          </span>
        </div>
      </Link>
    </li>
  )
}

export function ListSectionFoot({
  shown,
  total,
  href,
  noun,
}: {
  shown: number
  total: number
  href: string
  noun: string
}) {
  // Footer under recent lists links to full commission or order desk.
  const rangeLabel =
    total === 0 ? `No ${noun} yet` : `Showing ${shown} of ${total}`

  return (
    <div className="admin-dash-list-foot">
      <p className="admin-dash-list-foot__range">{rangeLabel}</p>
      <Link href={href} className="sign-in-link">
        {`View all ${noun}`}
      </Link>
    </div>
  )
}

export function AdminQuickSiteLinks() {
  // Shortcuts to public site pages for spot checking customer view.
  return (
    <section className="admin-dash-card">
      <div className="admin-dash-card__header">
        <div>
          <h2 className="admin-dash-card__title font-display">Site</h2>
        </div>
      </div>
      <div className="admin-dash-actions admin-dash-actions--grid">
        <Link href="/" className="btn-pill btn-pill--primary admin-dash-actions__btn">
          Home
        </Link>
        <Link href="/shop" className="btn-pill btn-pill--secondary admin-dash-actions__btn">
          Shop
        </Link>
        <Link href="/portfolio" className="btn-pill btn-pill--secondary admin-dash-actions__btn">
          Portfolio
        </Link>
        <Link href="/commission" className="btn-pill btn-pill--primary admin-dash-actions__btn">
          Commission
        </Link>
      </div>
    </section>
  )
}

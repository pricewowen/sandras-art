'use client'

// Shop order list. JWT getOrders through gateway then in-memory filters.
// Row hop: orderPublicPath link then order detail for fulfillment status PATCH.
import Link from 'next/link'
import { useCallback } from 'react'

import AdminDeskFiltersSidebar from '@/components/admin/AdminDeskFiltersSidebar'
import AdminDeskListPage from '@/components/admin/AdminDeskListPage'
import AdminRowOpenArrow from '@/components/admin/AdminRowOpenArrow'
import { OrderStatusBadge } from '@/components/admin/AdminStatusBadge'
import {
  collectOrderPriceBounds,
  emptyOrderDeskFilters,
  matchesOrderDeskFilters,
  orderDeskFiltersActive,
  sortDeskItems,
  type OrderDeskFilters,
} from '@/lib/adminDeskFilters'
import { getOrders } from '@/lib/api'
import { assigneeListLabel } from '@/lib/assignedAdmin'
import { formatPrice } from '@/lib/formatPrice'
import { orderStatusLabel } from '@/lib/orderStatus'
import { paymentStatusLabel } from '@/lib/paymentStatus'
import { orderNumberLabel, orderPublicPath } from '@/lib/publicRef'
import { fulfillmentMethodLabel } from '@/lib/validation/fulfillment'
import type { ShopOrder } from '@/types'

export default function AdminOrdersPage() {
  // Tokened list response becomes the desk's source rows.
  const load = useCallback(async (token: string) => {
    const response = await getOrders(token)
    // Soft fail when order service is down. Empty desk without error overlay.
    if (response.success === false) return []
    return response.data ?? []
  }, [])

  // Price bounds come from the list so the sidebar slider matches real totals.
  const filterAndSort = useCallback((items: ShopOrder[], filters: OrderDeskFilters) => {
    const priceBounds = collectOrderPriceBounds(items)
    const matched = items.filter((item) =>
      matchesOrderDeskFilters(item, filters, priceBounds),
    )
    return sortDeskItems(matched, filters.sort)
  }, [])

  return (
    <AdminDeskListPage
      title="Orders"
      lede="Review orders. Update fulfillment."
      emptyMessage="No shop orders yet."
      noMatchMessage="No orders match these filters."
      loadErrorMessage="Shop orders did not load. Try again."
      load={load}
      emptyFilters={emptyOrderDeskFilters}
      filtersActive={orderDeskFiltersActive}
      filterAndSort={filterAndSort}
      search={{
        id: 'orders-query',
        label: 'Order Search',
        placeholder: 'Name, email, piece, or order number',
        value: (f) => f.query,
        onChange: (f, query) => ({ ...f, query }),
      }}
      renderFilters={({ filters, resultCount, dateBounds, onChange, onClear, items }) => {
        const priceBounds = collectOrderPriceBounds(items)
        return (
          <AdminDeskFiltersSidebar
            mode="orders"
            filters={filters}
            resultCount={resultCount}
            dateBounds={dateBounds}
            priceBounds={priceBounds}
            previewCount={(draft) => filterAndSort(items, draft).length}
            onChange={onChange}
            onClear={onClear}
          />
        )
      }}
      renderRow={(order) => {
        const name = `${order.firstName} ${order.lastName}`.trim() || 'Customer'
        // Name, piece, fulfillment, payment, and assignee join the secondary line.
        const secondary = [
          name,
          order.artworkTitle,
          fulfillmentMethodLabel(order.fulfillmentMethod),
          paymentStatusLabel(order.paidAt),
          assigneeListLabel(order),
        ]
          .map((value) => value?.trim())
          .filter((value): value is string => Boolean(value))
          .join(' · ')
        // CAD order total shown in the aside price column.
        const price = formatPrice(Number(order.totalAmount))

        // Row links to detail page for fulfillment status PATCH.
        return (
          <li key={order.id}>
            <Link
              href={`/admin/orders/${orderPublicPath(order)}`}
              className="admin-desk-row admin-desk-row--plain"
              aria-label={`View ${orderNumberLabel(order)} from ${name}, ${orderStatusLabel(order.status)}, ${paymentStatusLabel(order.paidAt)}`}
            >
              <div className="admin-desk-row__meta">
                <div className="admin-desk-row__primary">
                  <p className="admin-desk-row__title font-display">
                    {orderNumberLabel(order)}
                  </p>
                  {secondary ? (
                    <p className="admin-desk-row__detail">{secondary}</p>
                  ) : null}
                </div>
                <p className="admin-desk-row__detail admin-desk-row__aside admin-desk-row__price">
                  {price || ''}
                </p>
              </div>
              <div className="admin-desk-row__actions">
                <OrderStatusBadge status={order.status} />
                <AdminRowOpenArrow />
              </div>
            </Link>
          </li>
        )
      }}
    />
  )
}

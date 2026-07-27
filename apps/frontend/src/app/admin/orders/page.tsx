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
  // Soft-fail throw: success false becomes an Error so AdminDeskListPage shows loadErrorMessage.
  const load = useCallback(async (token: string) => {
    // getOrders sends the admin JWT through the gateway to order-service.
    const response = await getOrders(token)
    if (response.success === false) {
      // Soft-fail throw. Shared list page catches this and shows the load error banner.
      throw new Error(response.message || 'Shop orders did not load. Try again.')
    }
    // Successful body becomes the in-memory filter source for the sidebar.
    return response.data ?? []
  }, [])

  // Price bounds come from the list so the sidebar slider matches real totals.
  // Filters match in memory then sort. No second gateway round trip.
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
      getSearchQuery={(f) => f.query}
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

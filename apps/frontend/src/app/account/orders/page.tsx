'use client'

// Signed-in customer shop order list. Same filters and pagination as the admin desk.
// Data hop: AdminDeskListPage then Bearer then getMyOrders then client filter/sort then rows.
// Nested under account/layout.tsx so missing JWT already redirected to /sign-in.
import Link from 'next/link'
import { useCallback } from 'react'

import AdminDeskFiltersSidebar from '@/components/admin/AdminDeskFiltersSidebar'
import AdminDeskListPage from '@/components/admin/AdminDeskListPage'
import AdminRowOpenArrow from '@/components/admin/AdminRowOpenArrow'
import { CustomerOrderStatusBadge } from '@/components/admin/AdminStatusBadge'
import { homeSectionAttrs } from '@/components/home/homeBand'
import {
  collectOrderPriceBounds,
  emptyOrderDeskFilters,
  matchesOrderDeskFilters,
  orderDeskFiltersActive,
  sortDeskItems,
  type OrderDeskFilters,
} from '@/lib/adminDeskFilters'
import { getMyOrders } from '@/lib/api'
import { formatPrice } from '@/lib/formatPrice'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import { customerOrderStatusLabel } from '@/lib/orderStatus'
import { paymentStatusLabel } from '@/lib/paymentStatus'
import { orderNumberLabel, orderPublicPath } from '@/lib/publicRef'
import { fulfillmentMethodLabel } from '@/lib/validation/fulfillment'
import type { ShopOrder } from '@/types'

export default function CustomerOrdersPage() {
  // Same band + container frame as account settings and order detail.
  const { className: bandClass } = homeSectionAttrs('light')

  // Token comes from AdminDeskListPage after the account layout JWT gate.
  const load = useCallback(async (token: string) => {
    const response = await getMyOrders(token)
    if (response.success === false) {
      throw new Error(response.message || 'Your orders did not load. Try again.')
    }
    return response.data ?? []
  }, [])

  // Client-side filter and sort. Price bounds come from the loaded order list.
  const filterAndSort = useCallback((items: ShopOrder[], filters: OrderDeskFilters) => {
    const priceBounds = collectOrderPriceBounds(items)
    const matched = items.filter((item) =>
      matchesOrderDeskFilters(item, filters, priceBounds),
    )
    return sortDeskItems(matched, filters.sort)
  }, [])

  return (
    <section className={bandClass}>
      <div className="container-page">
        <AdminDeskListPage
          subheading="Account"
          title="Your orders"
          lede="Shop purchases and fulfillment status."
          emptyMessage="No orders yet."
          noMatchMessage="No orders match these filters."
          loadErrorMessage="Your orders did not load. Try again."
          clearSessionOnUnauthorized={false}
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
                audience="customer"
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
            // Public path prefers SO ref when present for stable customer URLs.
            const path = orderPublicPath(order)
            const title = orderNumberLabel(order)
            const price = formatPrice(Number(order.totalAmount))
            // Strip wrapping quotes some titles still carry from older data.
            const piece =
              order.artworkTitle?.trim().replace(/^"|"$/g, '') || null
            // Secondary line joins piece, price, fulfillment, payment, and relative day.
            const secondary = [
              piece,
              price,
              fulfillmentMethodLabel(order.fulfillmentMethod),
              paymentStatusLabel(order.paidAt),
              formatRelativeDay(order.dateCreated),
            ]
              .map((value) => value?.trim())
              .filter((value): value is string => Boolean(value))
              .join(' · ')

            return (
              <li key={order.id}>
                <Link
                  href={`/account/orders/${path}`}
                  className="admin-desk-row admin-desk-row--plain"
                  aria-label={`View ${title}, ${customerOrderStatusLabel(order.status)}, ${paymentStatusLabel(order.paidAt)}`}
                >
                  <div className="admin-desk-row__meta">
                    <div className="admin-desk-row__primary">
                      <p className="admin-desk-row__title font-display">{title}</p>
                      {secondary ? (
                        <p className="admin-desk-row__detail">{secondary}</p>
                      ) : null}
                    </div>
                  </div>
                  <div className="admin-desk-row__actions">
                    <CustomerOrderStatusBadge status={order.status} />
                    <AdminRowOpenArrow />
                  </div>
                </Link>
              </li>
            )
          }}
        />
      </div>
    </section>
  )
}

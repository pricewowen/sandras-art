'use client'

// Signed-in customer shop order list. Same filters and pagination as the admin desk.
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

  const load = useCallback(async (token: string) => {
    const response = await getMyOrders(token)
    if (response.success === false) return []
    return response.data ?? []
  }, [])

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
          load={load}
          emptyFilters={emptyOrderDeskFilters}
          filtersActive={orderDeskFiltersActive}
          filterAndSort={filterAndSort}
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
            const path = orderPublicPath(order)
            const title = orderNumberLabel(order)
            const price = formatPrice(Number(order.totalAmount))
            const piece =
              order.artworkTitle?.trim().replace(/^"|"$/g, '') || null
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

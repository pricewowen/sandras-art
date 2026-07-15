'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

import AdminDeskFiltersSidebar from '@/components/admin/AdminDeskFiltersSidebar'
import { OrderStatusBadge } from '@/components/admin/AdminStatusBadge'
import AdminRowOpenArrow from '@/components/admin/AdminRowOpenArrow'
import CatalogPagination from '@/components/browse/CatalogPagination'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { useScrollResultsOnPageChange } from '@/hooks/useScrollResultsOnPageChange'
import { ADMIN_DESK_PAGE_SIZE } from '@/lib/adminDeskList'
import {
  collectDeskDateBounds,
  collectOrderPriceBounds,
  emptyOrderDeskFilters,
  matchesOrderDeskFilters,
  orderDeskFiltersActive,
  sortDeskItems,
  type OrderDeskFilters,
} from '@/lib/adminDeskFilters'
import { getOrders } from '@/lib/api'
import { clearJwtToken, getJwtToken } from '@/lib/auth'
import { formatPrice } from '@/lib/formatPrice'
import { orderStatusLabel } from '@/lib/orderStatus'
import type { ShopOrder } from '@/types'

export default function AdminOrdersPage() {
  const router = useRouter()
  const [orders, setOrders] = useState<ShopOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const [filters, setFilters] = useState<OrderDeskFilters>(emptyOrderDeskFilters)
  const [page, setPage] = useState(1)
  const resultsTopRef = useRef<HTMLDivElement>(null)

  const loadOrders = useCallback(async () => {
    const token = getJwtToken()
    if (!token) return

    setLoading(true)
    setError('')

    try {
      const response = await getOrders(token)
      setOrders(response.data ?? [])
    } catch (err) {
      if (err instanceof Error && err.message === 'Unauthorized') {
        clearJwtToken()
        router.replace('/sign-in')
        return
      }
      setError('Your shop orders did not load. Try again.')
      setOrders([])
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    void loadOrders()
  }, [loadOrders, retryCount])

  const dateBounds = useMemo(() => collectDeskDateBounds(orders), [orders])
  const priceBounds = useMemo(() => collectOrderPriceBounds(orders), [orders])

  const filtered = useMemo(() => {
    const matched = orders.filter((item) =>
      matchesOrderDeskFilters(item, filters, priceBounds),
    )
    return sortDeskItems(matched, filters.sort)
  }, [orders, filters, priceBounds])

  const totalPages = Math.max(1, Math.ceil(filtered.length / ADMIN_DESK_PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageStart = (safePage - 1) * ADMIN_DESK_PAGE_SIZE
  const visible = filtered.slice(pageStart, pageStart + ADMIN_DESK_PAGE_SIZE)
  const onPageChange = useScrollResultsOnPageChange(
    resultsTopRef,
    safePage,
    pageStart,
    setPage,
  )

  useEffect(() => {
    setPage(1)
  }, [filters])

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  const commitFilters = (next: OrderDeskFilters) => {
    setFilters(next)
  }

  return (
    <div className="admin-browse-page">
      <ScrollReveal variant="fade-up">
        <header className="page-intro admin-browse-page__intro">
          <p className="subheading">Studio desk</p>
          <h1 className="page-intro__title font-display">Orders</h1>
          <p className="page-intro__lede">
            Pack and ship shop purchases. Mark orders complete when done.
          </p>
        </header>
      </ScrollReveal>

      {error ? (
        <div className="admin-error-block" role="alert">
          <p className="admin-notice">{error}</p>
          <button
            type="button"
            className="browse-empty__action"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try again
          </button>
        </div>
      ) : null}

      {loading ? (
        <div className="browse-layout admin-catalog">
          <div className="browse-sidebar" aria-hidden>
            <div className="skeleton h-64 w-full rounded-md" />
          </div>
          <div className="browse-results">
            <ul className="admin-portfolio-list" aria-hidden>
              {Array.from({ length: 4 }, (_, i) => (
                <li
                  key={i}
                  className="admin-portfolio-row admin-portfolio-row--plain admin-portfolio-row--skel"
                >
                  <div className="admin-portfolio-row__meta">
                    <div className="admin-portfolio-row__primary">
                      <div className="skeleton admin-dash-skel admin-dash-skel--line" />
                      <div className="skeleton admin-dash-skel admin-dash-skel--line-sm" />
                    </div>
                    <p className="admin-portfolio-row__aside" />
                  </div>
                  <div className="admin-portfolio-row__actions">
                    <div className="skeleton admin-dash-skel admin-dash-skel--badge" />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div className="browse-layout admin-catalog">
          <AdminDeskFiltersSidebar
            mode="orders"
            filters={filters}
            resultCount={filtered.length}
            dateBounds={dateBounds}
            priceBounds={priceBounds}
            onChange={commitFilters}
            onClear={() => commitFilters(emptyOrderDeskFilters())}
          />

          <div className="browse-results" ref={resultsTopRef}>
            {orders.length === 0 && !error ? (
              <p className="admin-empty">No shop orders yet.</p>
            ) : filtered.length === 0 ? (
              <div className="admin-dash-empty">
                <p className="admin-dash-empty__text">No orders match these filters.</p>
                {orderDeskFiltersActive(filters) ? (
                  <button
                    type="button"
                    className="browse-empty__action"
                    onClick={() => commitFilters(emptyOrderDeskFilters())}
                  >
                    Clear filters
                  </button>
                ) : null}
              </div>
            ) : (
              <>
                <p className="admin-catalog__range">
                  Showing {pageStart + 1} to{' '}
                  {Math.min(pageStart + ADMIN_DESK_PAGE_SIZE, filtered.length)} of{' '}
                  {filtered.length}
                </p>

                <ul className="admin-portfolio-list">
                  {visible.map((order) => {
                    const name =
                      `${order.firstName} ${order.lastName}`.trim() || 'Customer'
                    const secondary = [order.artworkTitle, order.city]
                      .map((value) => value?.trim())
                      .filter((value): value is string => Boolean(value))
                      .join(' · ')
                    const price = formatPrice(Number(order.totalAmount))

                    return (
                      <li key={order.id}>
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="admin-portfolio-row admin-portfolio-row--plain"
                          aria-label={`View order from ${name}, ${orderStatusLabel(order.status)}`}
                        >
                          <div className="admin-portfolio-row__meta">
                            <div className="admin-portfolio-row__primary">
                              <p className="admin-portfolio-row__title font-display">
                                {name}
                              </p>
                              {secondary ? (
                                <p className="admin-portfolio-row__detail">{secondary}</p>
                              ) : null}
                            </div>
                            <p className="admin-portfolio-row__detail admin-portfolio-row__aside admin-portfolio-row__price">
                              {price || ''}
                            </p>
                          </div>
                          <div className="admin-portfolio-row__actions">
                            <OrderStatusBadge status={order.status} />
                            <AdminRowOpenArrow />
                          </div>
                        </Link>
                      </li>
                    )
                  })}
                </ul>

                <CatalogPagination
                  page={safePage}
                  totalPages={totalPages}
                  onPageChange={onPageChange}
                />
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

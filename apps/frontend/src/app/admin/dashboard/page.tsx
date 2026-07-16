'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'

import { Button } from '@/components/ui/Button'
import {
  CommissionStatusBadge,
  OrderStatusBadge,
} from '@/components/admin/AdminStatusBadge'
import { AdminStatusPip } from '@/components/admin/AdminStatusPip'
import { getArtworks, getCommissions, getOrders } from '@/lib/api'
import { clearJwtToken, getJwtToken } from '@/lib/auth'
import { isActiveCommissionStatus, commissionStatusLabel } from '@/lib/commissionStatus'
import { formatPrice } from '@/lib/formatPrice'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import { isOpenOrderStatus, orderStatusLabel } from '@/lib/orderStatus'
import type { Commission, ShopOrder } from '@/types'

const LIST_LIMIT = 3

function sortByNewest(a: { dateCreated?: string }, b: { dateCreated?: string }): number {
  const aTime = a.dateCreated ? new Date(a.dateCreated).getTime() : 0
  const bTime = b.dateCreated ? new Date(b.dateCreated).getTime() : 0
  return bTime - aTime
}

function CommissionRow({ commission }: { commission: Commission }) {
  const status = commission.status?.trim() || 'New'
  const piece = commission.pieceType?.trim() || 'Commission inquiry'
  const details = [commission.city, commission.budgetRange, commission.timeline]
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value))
  const name = `${commission.firstName} ${commission.lastName}`.trim() || 'Request'

  return (
    <li>
      <Link
        href={`/admin/commissions/${commission.id}`}
        className="admin-dash-request"
        aria-label={`View request #${commission.id} from ${name}, ${commissionStatusLabel(status)}`}
      >
        <div className="admin-dash-request__content">
          <p className="admin-dash-request__name">Request #{commission.id}</p>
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

function OrderRow({ order }: { order: ShopOrder }) {
  const status = order.status?.trim() || 'Pending'
  const piece = order.artworkTitle?.trim() || 'Shop piece'
  const details = [order.city, formatPrice(Number(order.totalAmount))]
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value))
  const name = `${order.firstName} ${order.lastName}`.trim() || 'Customer'

  return (
    <li>
      <Link
        href={`/admin/orders/${order.id}`}
        className="admin-dash-request"
        aria-label={`View order #${order.id} from ${name}, ${orderStatusLabel(status)}`}
      >
        <div className="admin-dash-request__content">
          <p className="admin-dash-request__name">Order #{order.id}</p>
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

function CommissionRowsSkeleton({ count = LIST_LIMIT }: { count?: number }) {
  return (
    <ul className="admin-dash-requests" aria-hidden>
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className="admin-dash-request admin-dash-request--skel">
          <div className="admin-dash-request__content">
            <div className="skeleton admin-dash-skel admin-dash-skel--line" />
            <div className="skeleton admin-dash-skel admin-dash-skel--line-sm" />
          </div>
          <div className="admin-dash-request__aside">
            <div className="skeleton admin-dash-skel admin-dash-skel--line-sm" />
            <div className="skeleton admin-dash-skel admin-dash-skel--line-sm" />
          </div>
        </li>
      ))}
    </ul>
  )
}

function ListSectionFoot({
  loading,
  title,
  meta,
  href,
  buttonLabel,
  buttonVariant = 'secondary',
}: {
  loading: boolean
  title: string
  meta: string
  href: string
  buttonLabel: string
  buttonVariant?: 'primary' | 'secondary'
}) {
  return (
    <div className="admin-dash-card__foot">
      {loading ? (
        <div className="admin-dash-card__foot-copy" aria-hidden>
          <div className="skeleton admin-dash-skel admin-dash-skel--line" />
          <div className="skeleton admin-dash-skel admin-dash-skel--line-sm" />
        </div>
      ) : (
        <div className="admin-dash-card__foot-copy">
          <p className="admin-dash-card__foot-title">{title}</p>
          <p className="admin-dash-card__foot-meta">{meta}</p>
        </div>
      )}
      <Button href={href} variant={buttonVariant} className="admin-dash-card__foot-btn">
        {buttonLabel}
      </Button>
    </div>
  )
}

export default function AdminDashboardPage() {
  const router = useRouter()
  const [shopCount, setShopCount] = useState(0)
  const [portfolioCount, setPortfolioCount] = useState(0)
  const [commissions, setCommissions] = useState<Commission[]>([])
  const [orders, setOrders] = useState<ShopOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)

  // Four parallel loads fill counts and the recent request/order previews.
  const loadDashboard = useCallback(async () => {
    const token = getJwtToken()
    if (!token) return

    setLoading(true)
    setError(null)

    try {
      const [shopResult, portfolioResult, commissionsResult, ordersResult] =
        await Promise.allSettled([
          getArtworks('All', 0, 1, 'shop'),
          getArtworks('All', 0, 1, 'portfolio'),
          getCommissions(token),
          getOrders(token),
        ])

      // Only commissions/orders require auth. Reject them and the session is cleared.
      for (const result of [
        commissionsResult,
        ordersResult,
      ] as PromiseSettledResult<unknown>[]) {
        if (
          result.status === 'rejected' &&
          result.reason instanceof Error &&
          result.reason.message === 'Unauthorized'
        ) {
          clearJwtToken()
          router.replace('/sign-in')
          return
        }
      }

      const shopRes = shopResult.status === 'fulfilled' ? shopResult.value : null
      const portfolioRes =
        portfolioResult.status === 'fulfilled' ? portfolioResult.value : null
      const commissionsRes =
        commissionsResult.status === 'fulfilled' ? commissionsResult.value : null
      const ordersRes =
        ordersResult.status === 'fulfilled' ? ordersResult.value : null

      setShopCount(shopRes?.data.totalItems ?? 0)
      setPortfolioCount(portfolioRes?.data.totalItems ?? 0)
      setCommissions(commissionsRes?.data ?? [])
      setOrders(ordersRes?.data ?? [])

      const anyUnavailable =
        !shopRes ||
        !portfolioRes ||
        commissionsResult.status !== 'fulfilled' ||
        commissionsRes?.success === false ||
        ordersResult.status !== 'fulfilled' ||
        ordersRes?.success === false

      if (anyUnavailable) {
        setError(
          "Some studio data couldn't load. Counts and lists may be incomplete until services are back.",
        )
      }
    } catch (err) {
      if (err instanceof Error && err.message === 'Unauthorized') {
        clearJwtToken()
        router.replace('/sign-in')
        return
      }
      setError("We couldn't load the dashboard. Please try again.")
      setShopCount(0)
      setPortfolioCount(0)
      setCommissions([])
      setOrders([])
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    void loadDashboard()
  }, [loadDashboard, retryCount])

  // Metrics and the checklist derive from the full commission and order arrays.
  const pendingCount = useMemo(
    () => commissions.filter((item) => isActiveCommissionStatus(item.status)).length,
    [commissions],
  )

  const openOrderCount = useMemo(
    () => orders.filter((item) => isOpenOrderStatus(item.status)).length,
    [orders],
  )

  const recentRequests = useMemo(() => {
    return [...commissions].sort(sortByNewest).slice(0, LIST_LIMIT)
  }, [commissions])

  const recentOrders = useMemo(() => {
    return [...orders].sort(sortByNewest).slice(0, LIST_LIMIT)
  }, [orders])

  const requestsFoot = useMemo(() => {
    const total = commissions.length
    const shown = recentRequests.length
    const more = Math.max(0, total - shown)

    if (total === 0) {
      return {
        title: 'No requests yet',
        meta: 'New commission inquiries will appear here.',
      }
    }

    if (more === 0) {
      return {
        title: 'All requests shown',
        meta: 'Nothing else is waiting in the full list.',
      }
    }

    return {
      title: more === 1 ? '1 more request not shown' : `${more} more requests not shown`,
      meta: 'Open the full list to review the rest.',
    }
  }, [commissions.length, recentRequests.length])

  const ordersFoot = useMemo(() => {
    const total = orders.length
    const shown = recentOrders.length
    const more = Math.max(0, total - shown)

    if (total === 0) {
      return {
        title: 'No shop orders yet',
        meta: 'Purchases from the shop will appear here.',
      }
    }

    if (more === 0) {
      return {
        title: 'All recent orders shown',
        meta: 'Open the full list for older purchases.',
      }
    }

    return {
      title: more === 1 ? '1 more order not shown' : `${more} more orders not shown`,
      meta: 'Open the full list to manage the rest.',
    }
  }, [orders.length, recentOrders.length])

  const focusLine = useMemo(() => {
    if (pendingCount === 0) return 'No commission requests waiting right now.'
    if (pendingCount === 1) return '1 commission request is waiting for a reply.'
    return `${pendingCount} commission requests are waiting for a reply.`
  }, [pendingCount])

  // Checklist done flags come from open counts plus whether shop listings exist.
  const nextSteps = useMemo(() => {
    const steps: {
      id: string
      label: string
      detail: string
      href: string
      done: boolean
    }[] = [
      {
        id: 'commission-requests',
        label: 'Review commission requests',
        detail:
          pendingCount > 0
            ? `${pendingCount} new ${pendingCount === 1 ? 'inquiry needs' : 'inquiries need'} a reply`
            : 'Inbox is clear',
        href: '/admin/commissions',
        done: pendingCount === 0,
      },
      {
        id: 'open-orders',
        label: 'Finish open orders',
        detail:
          openOrderCount > 0
            ? `${openOrderCount} shop ${openOrderCount === 1 ? 'order needs' : 'orders need'} fulfillment`
            : 'No open orders right now',
        href: '/admin/orders',
        done: openOrderCount === 0,
      },
      {
        id: 'shop-listings',
        label: 'Update listings',
        detail:
          shopCount > 0
            ? 'Check pricing, availability, and mark sold listings'
            : 'Add your first listing',
        href: shopCount > 0 ? '/admin/listings' : '/admin/artworks/new?listing=shop',
        done: shopCount > 0,
      },
    ]
    return steps
  }, [pendingCount, openOrderCount, shopCount])

  return (
    <div className="admin-dash">
      <header className="page-intro admin-dash__intro">
        <p className="subheading">Studio desk</p>
        <h1 className="page-intro__title font-display">Dashboard</h1>
        <p className="page-intro__lede">
          Review requests and manage your collection from here.
        </p>
      </header>

      {error ? (
        <div className="admin-dash__banner browse-empty" role="alert">
          <p className="browse-empty__lede">{error}</p>
          <div className="browse-empty__actions">
            <button
              type="button"
              className="browse-empty__action"
              onClick={() => setRetryCount((count) => count + 1)}
            >
              Try again
            </button>
          </div>
        </div>
      ) : null}

      <div className="admin-dash__grid">
        <div className="admin-dash__main">
          <section className="admin-dash-card">
            <p className="subheading">Welcome back</p>
            {loading ? (
              <>
                <div className="skeleton admin-dash-skel admin-dash-skel--title" />
                <div className="skeleton admin-dash-skel admin-dash-skel--line" />
              </>
            ) : (
              <>
                <h2 className="admin-dash-card__title font-display">Today&apos;s focus</h2>
                <p className="admin-dash-card__focus">{focusLine}</p>
              </>
            )}
          </section>

          <section className="admin-dash-card admin-dash-card--list">
            <div className="admin-dash-card__header">
              <div>
                <h2 className="admin-dash-card__title font-display">Recent requests</h2>
                <p className="admin-dash-card__lede">
                  Newest commission inquiries from your site.
                </p>
              </div>
            </div>

            {loading ? (
              <CommissionRowsSkeleton />
            ) : recentRequests.length === 0 ? (
              <div className="admin-dash-empty">
                <p className="admin-dash-request__name">No commission requests yet.</p>
              </div>
            ) : (
              <ul className="admin-dash-requests">
                {recentRequests.map((request) => (
                  <CommissionRow key={request.id} commission={request} />
                ))}
              </ul>
            )}

            <ListSectionFoot
              loading={loading}
              title={requestsFoot.title}
              meta={requestsFoot.meta}
              href="/admin/commissions"
              buttonLabel="View all requests"
              buttonVariant="primary"
            />
          </section>

          <section className="admin-dash-card admin-dash-card--list">
            <div className="admin-dash-card__header">
              <div>
                <h2 className="admin-dash-card__title font-display">Recent orders</h2>
                <p className="admin-dash-card__lede">
                  Latest purchases from the shop.
                </p>
              </div>
            </div>

            {loading ? (
              <CommissionRowsSkeleton />
            ) : recentOrders.length === 0 ? (
              <div className="admin-dash-empty">
                <p className="admin-dash-request__name">No orders yet.</p>
              </div>
            ) : (
              <ul className="admin-dash-requests">
                {recentOrders.map((order) => (
                  <OrderRow key={order.id} order={order} />
                ))}
              </ul>
            )}

            <ListSectionFoot
              loading={loading}
              title={ordersFoot.title}
              meta={ordersFoot.meta}
              href="/admin/orders"
              buttonLabel="View all orders"
            />
          </section>
        </div>

        <aside className="admin-dash__side">
          <section className="admin-dash-card">
            <h2 className="admin-dash-card__title font-display">At a glance</h2>
            <p className="admin-dash-card__lede">Current totals for your catalog and inbox.</p>
            {loading ? (
              <div className="admin-dash-metrics">
                {[1, 2, 3, 4].map((key) => (
                  <div key={key} className="admin-dash-metric">
                    <div className="skeleton admin-dash-skel admin-dash-skel--line-sm" />
                    <div className="skeleton admin-dash-skel admin-dash-skel--stat" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="admin-dash-metrics">
                <Link href="/admin/orders" className="admin-dash-metric">
                  <p className="admin-dash-metric__label">Open orders</p>
                  <p className="admin-dash-metric__value font-display">{openOrderCount}</p>
                </Link>
                <Link href="/admin/commissions" className="admin-dash-metric">
                  <p className="admin-dash-metric__label">Open requests</p>
                  <p className="admin-dash-metric__value font-display">{pendingCount}</p>
                </Link>
                <Link href="/admin/listings" className="admin-dash-metric">
                  <p className="admin-dash-metric__label">Shop listings</p>
                  <p className="admin-dash-metric__value font-display">{shopCount}</p>
                </Link>
                <Link href="/admin/works" className="admin-dash-metric">
                  <p className="admin-dash-metric__label">Portfolio works</p>
                  <p className="admin-dash-metric__value font-display">{portfolioCount}</p>
                </Link>
              </div>
            )}
          </section>

          <section className="admin-dash-card">
            <h2 className="admin-dash-card__title font-display">Next steps</h2>
            <p className="admin-dash-card__lede">
              Daily work across requests, orders, and the shop.
            </p>
            {loading ? (
              <ul className="admin-dash-checklist">
                {[1, 2, 3].map((key) => (
                  <li key={key} className="admin-dash-check">
                    <div className="skeleton admin-dash-skel admin-dash-skel--check" />
                    <div className="admin-dash-check__copy">
                      <div className="skeleton admin-dash-skel admin-dash-skel--line" />
                      <div className="skeleton admin-dash-skel admin-dash-skel--line-sm" />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="admin-dash-checklist">
                {nextSteps.map((step) => (
                  <li key={step.id}>
                    <Link href={step.href} className="admin-dash-check">
                      <span
                        className={`admin-dash-check__mark${
                          step.done ? ' admin-dash-check__mark--done' : ''
                        }`}
                        aria-hidden
                      >
                        <AdminStatusPip
                          kind={step.done ? 'complete' : 'incomplete'}
                        />
                      </span>
                      <span className="admin-dash-check__copy">
                        <span className="admin-dash-check__label">{step.label}</span>
                        <span className="admin-dash-check__detail">{step.detail}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <AdminQuickSiteLinks />
        </aside>
      </div>
    </div>
  )
}

function AdminQuickSiteLinks() {
  return (
    <section className="admin-dash-card">
      <div className="admin-dash-card__header">
        <div>
          <h2 className="admin-dash-card__title font-display">Customer view</h2>
          <p className="admin-dash-card__lede">
            Open the public site with the customer menu. Click Admin anytime to return.
          </p>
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

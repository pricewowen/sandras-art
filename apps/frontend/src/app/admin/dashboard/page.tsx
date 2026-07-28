'use client'

// Desk home. Parallel gateway loads for catalog counts, commissions, and orders.
// Data hop: JWT then getArtworks counts plus getCommissions and getOrders then metrics.
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'

import {
  CommissionStatusBadge,
  OrderStatusBadge,
} from '@/components/admin/AdminStatusBadge'
import { AdminDeskLoadError } from '@/components/admin/AdminDeskLoadState'
import { AdminStatusPip } from '@/components/admin/AdminStatusPip'
import { getArtworks, getCommissions, getOrders } from '@/lib/api'
import { handleUnauthorizedError } from '@/lib/authApiError'
import { getJwtToken } from '@/lib/auth'
import { isActiveCommissionStatus, commissionStatusKind, commissionStatusLabel } from '@/lib/commissionStatus'
import { formatBudgetRangeLabel, formatPrice } from '@/lib/formatPrice'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import { isOpenOrderStatus, orderStatusLabel } from '@/lib/orderStatus'
import {
  orderNumberLabel,
  orderPublicPath,
  requestNumberLabel,
  requestPublicPath,
} from '@/lib/publicRef'
import { fulfillmentMethodLabel } from '@/lib/validation/fulfillment'
import type { Commission, ShopOrder } from '@/types'

const LIST_LIMIT = 3

// Newest first sort for recent request and order preview rows.
function sortByNewest(a: { dateCreated?: string }, b: { dateCreated?: string }): number {
  const aTime = a.dateCreated ? new Date(a.dateCreated).getTime() : 0
  const bTime = b.dateCreated ? new Date(b.dateCreated).getTime() : 0
  return bTime - aTime
}

function CommissionRow({ commission }: { commission: Commission }) {
  const status = commission.status?.trim() || 'New'
  const piece = commission.pieceType?.trim() || 'Commission inquiry'
  // Fulfillment, budget, and timeline come from commission gateway record.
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

function OrderRow({ order }: { order: ShopOrder }) {
  const status = order.status?.trim() || 'Pending'
  const piece = order.artworkTitle?.trim() || 'Shop piece'
  // Fulfillment method and CAD total from order gateway record.
  const details = [
    fulfillmentMethodLabel(order.fulfillmentMethod),
    formatPrice(Number(order.totalAmount)),
  ]
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value))
  const name = `${order.firstName} ${order.lastName}`.trim() || 'Customer'

  return (
    <li>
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
  shown,
  total,
  href,
  noun,
}: {
  loading: boolean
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
      {loading ? (
        <div className="skeleton admin-dash-skel admin-dash-skel--line-sm" aria-hidden />
      ) : (
        <p className="admin-dash-list-foot__range">{rangeLabel}</p>
      )}
      {loading ? null : (
        <Link href={href} className="sign-in-link">
          {`View all ${noun}`}
        </Link>
      )}
    </div>
  )
}

export default function AdminDashboardPage() {
  const router = useRouter()
  // Catalog totals from public artwork list endpoints (page size 1 is enough).
  const [shopCount, setShopCount] = useState(0)
  const [portfolioCount, setPortfolioCount] = useState(0)
  // Full desk arrays drive recent previews, open counts, and checklist flags.
  const [commissions, setCommissions] = useState<Commission[]>([])
  const [orders, setOrders] = useState<ShopOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // Bumping retryCount re-runs loadDashboard after a partial failure.
  const [retryCount, setRetryCount] = useState(0)

  // Four parallel loads fill counts and the recent request and order previews.
  const loadDashboard = useCallback(async () => {
    const token = getJwtToken()
    if (!token) return

    setLoading(true)
    setError(null)

    try {
      const [shopResult, portfolioResult, commissionsResult, ordersResult] =
        await Promise.allSettled([
          // Public artwork list endpoints only need totalItems for counts.
          getArtworks('All', 0, 1, 'shop'),
          getArtworks('All', 0, 1, 'portfolio'),
          // Commission and order lists require admin JWT through gateway.
          getCommissions(token),
          getOrders(token),
        ])

      // Only commissions and orders require auth. Reject them and session is cleared.
      for (const result of [
        commissionsResult,
        ordersResult,
      ] as PromiseSettledResult<unknown>[]) {
        if (
          result.status === 'rejected' &&
          handleUnauthorizedError(result.reason, {
            clearSession: true,
            onCleared: () => router.replace('/sign-in'),
          })
        ) {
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
        // Soft fail. Keep partial counts and lists instead of wiping the desk.
        setError(
          "Some desk data did not load. Counts and lists may be incomplete.",
        )
      }
    } catch (err) {
      // Hard failure path. Clear metrics so the UI does not show stale numbers.
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace('/sign-in'),
        })
      ) {
        return
      }
      setError("Dashboard did not load. Try again.")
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

  // Metrics and checklist derive from full commission and order arrays in memory.
  const pendingCount = useMemo(
    () => commissions.filter((item) => isActiveCommissionStatus(item.status)).length,
    [commissions],
  )

  const openOrderCount = useMemo(
    () => orders.filter((item) => isOpenOrderStatus(item.status)).length,
    [orders],
  )

  // New inquiries that still need an offer or decline.
  const needsReplyCount = useMemo(
    () =>
      commissions.filter((item) => commissionStatusKind(item.status) === 'new').length,
    [commissions],
  )

  // Offer sent or paid work underway. Everything past first reply.
  const followUpCommissionCount = useMemo(
    () =>
      commissions.filter((item) => {
        const kind = commissionStatusKind(item.status)
        return kind === 'awaiting-payment' || kind === 'in-progress'
      }).length,
    [commissions],
  )

  const awaitingPaymentCount = useMemo(
    () =>
      commissions.filter(
        (item) => commissionStatusKind(item.status) === 'awaiting-payment',
      ).length,
    [commissions],
  )

  const inProgressCount = useMemo(
    () =>
      commissions.filter(
        (item) => commissionStatusKind(item.status) === 'in-progress',
      ).length,
    [commissions],
  )

  // Newest three requests for the Recent requests card.
  const recentRequests = useMemo(() => {
    return [...commissions].sort(sortByNewest).slice(0, LIST_LIMIT)
  }, [commissions])

  // Newest three orders for the Recent orders card.
  const recentOrders = useMemo(() => {
    return [...orders].sort(sortByNewest).slice(0, LIST_LIMIT)
  }, [orders])

  // Focus line calls out how many commission requests still need a reply.
  const focusLine = useMemo(() => {
    if (needsReplyCount === 0) return 'No requests need review.'
    if (needsReplyCount === 1) return '1 request needs a reply.'
    return `${needsReplyCount} requests need a reply.`
  }, [needsReplyCount])

  // Checklist partitions desk work: new replies, shop fulfillment, then live commissions.
  const nextSteps = useMemo(() => {
    const followDetailParts: string[] = []
    if (awaitingPaymentCount > 0) {
      followDetailParts.push(
        `${awaitingPaymentCount} awaiting payment`,
      )
    }
    if (inProgressCount > 0) {
      followDetailParts.push(`${inProgressCount} in progress`)
    }

    const steps: {
      id: string
      label: string
      detail: string
      href: string
      done: boolean
    }[] = [
      {
        id: 'commission-requests',
        label: 'Review requests',
        detail:
          needsReplyCount > 0
            ? `${needsReplyCount} need a reply`
            : 'Caught up',
        href: '/admin/commissions',
        done: needsReplyCount === 0,
      },
      {
        id: 'open-orders',
        label: 'Fulfill orders',
        detail:
          openOrderCount > 0
            ? `${openOrderCount} open`
            : 'Caught up',
        href: '/admin/orders',
        done: openOrderCount === 0,
      },
      {
        id: 'follow-commissions',
        label: 'Follow commissions',
        detail:
          followDetailParts.length > 0
            ? followDetailParts.join(' · ')
            : 'None open',
        href: '/admin/commissions',
        done: followUpCommissionCount === 0,
      },
    ]
    return steps
  }, [
    needsReplyCount,
    openOrderCount,
    awaitingPaymentCount,
    inProgressCount,
    followUpCommissionCount,
  ])

  return (
    <div className="admin-dash">
      <header className="page-intro admin-dash__intro">
        <p className="subheading">Studio desk</p>
        <h1 className="page-intro__title font-display">Dashboard</h1>
        <p className="page-intro__lede">Requests, orders, and listings.</p>
      </header>

      {error ? (
        // Soft-fail banner. Retry bumps retryCount then loadDashboard runs again.
        <AdminDeskLoadError
          message={error}
          onRetry={() => setRetryCount((count) => count + 1)}
        />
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
              </div>
            </div>

            {loading ? (
              <CommissionRowsSkeleton />
            ) : recentRequests.length === 0 ? (
              <div className="admin-dash-empty">
                <p className="admin-dash-request__name">No requests yet.</p>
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
              shown={recentRequests.length}
              total={commissions.length}
              href="/admin/commissions"
              noun="requests"
            />
          </section>

          <section className="admin-dash-card admin-dash-card--list">
            <div className="admin-dash-card__header">
              <div>
                <h2 className="admin-dash-card__title font-display">Recent orders</h2>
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
              shown={recentOrders.length}
              total={orders.length}
              href="/admin/orders"
              noun="orders"
            />
          </section>
        </div>

        <aside className="admin-dash__side">
          <section className="admin-dash-card">
            <h2 className="admin-dash-card__title font-display">At a glance</h2>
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
                  {/* Open = not completed or cancelled. Derived client-side from getOrders. */}
                  <p className="admin-dash-metric__label">Open orders</p>
                  <p className="admin-dash-metric__value font-display">{openOrderCount}</p>
                </Link>
                <Link href="/admin/commissions" className="admin-dash-metric">
                  {/* Active commission statuses from getCommissions via gateway. */}
                  <p className="admin-dash-metric__label">Open requests</p>
                  <p className="admin-dash-metric__value font-display">{pendingCount}</p>
                </Link>
                <Link href="/admin/listings" className="admin-dash-metric">
                  {/* Public shop catalog totalItems. No admin JWT required for this count. */}
                  <p className="admin-dash-metric__label">Shop listings</p>
                  <p className="admin-dash-metric__value font-display">{shopCount}</p>
                </Link>
                <Link href="/admin/works" className="admin-dash-metric">
                  {/* Public portfolio catalog totalItems. Soft-fails to 0 when unavailable. */}
                  <p className="admin-dash-metric__label">Portfolio works</p>
                  <p className="admin-dash-metric__value font-display">{portfolioCount}</p>
                </Link>
              </div>
            )}
          </section>

          <section className="admin-dash-card">
            <h2 className="admin-dash-card__title font-display">Next steps</h2>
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

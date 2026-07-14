'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'

import { getArtworks, getCommissions } from '@/lib/api'
import { clearJwtToken, getJwtToken } from '@/lib/auth'
import {
  commissionStatusBadgeClass,
  commissionStatusKind,
  commissionStatusLabel,
  isActiveCommissionStatus,
} from '@/lib/commissionStatus'
import { pieceTypeOptions } from '@/lib/validation/commission'
import type { Commission } from '@/types'

const RECENT_LIMIT = 5

function formatRequestDate(value?: string): string {
  if (!value) return 'Date unknown'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Date unknown'

  const diffMs = Date.now() - date.getTime()
  const dayMs = 24 * 60 * 60 * 1000
  const days = Math.floor(diffMs / dayMs)

  if (days < 0) return date.toLocaleDateString()
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  if (days < 30) {
    const weeks = Math.floor(days / 7)
    return weeks === 1 ? '1 week ago' : `${weeks} weeks ago`
  }

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatPieceTypeLabel(value?: string): string {
  const raw = value?.trim()
  if (!raw) return 'Commission inquiry'
  if (/^other:/i.test(raw)) return raw.replace(/^other:\s*/i, 'Other: ')
  const match = pieceTypeOptions.find((option) => option.value === raw)
  return match?.label ?? raw
}

export default function AdminDashboardPage() {
  const router = useRouter()
  const [catalogCount, setCatalogCount] = useState(0)
  const [shopCount, setShopCount] = useState(0)
  const [portfolioCount, setPortfolioCount] = useState(0)
  const [commissions, setCommissions] = useState<Commission[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)

  const loadDashboard = useCallback(async () => {
    const token = getJwtToken()
    if (!token) return

    setLoading(true)
    setError(null)

    try {
      const [allRes, shopRes, portfolioRes, commissionsRes] = await Promise.all([
        getArtworks('All', 0, 1),
        getArtworks('All', 0, 1, 'shop'),
        getArtworks('All', 0, 1, 'portfolio'),
        getCommissions(token),
      ])

      setCatalogCount(allRes.data.totalItems)
      setShopCount(shopRes.data.totalItems)
      setPortfolioCount(portfolioRes.data.totalItems)
      setCommissions(commissionsRes.data ?? [])
    } catch (err) {
      if (err instanceof Error && err.message === 'Unauthorized') {
        clearJwtToken()
        router.replace('/sign-in')
        return
      }
      setError("We couldn't load the dashboard. Please try again.")
      setCatalogCount(0)
      setShopCount(0)
      setPortfolioCount(0)
      setCommissions([])
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    void loadDashboard()
  }, [loadDashboard, retryCount])

  const pendingCount = useMemo(
    () => commissions.filter((item) => isActiveCommissionStatus(item.status)).length,
    [commissions],
  )

  const acceptedCount = useMemo(
    () => commissions.filter((item) => commissionStatusKind(item.status) === 'accepted').length,
    [commissions],
  )

  const recentRequests = useMemo(() => {
    return [...commissions]
      .sort((a, b) => {
        const aTime = a.dateCreated ? new Date(a.dateCreated).getTime() : 0
        const bTime = b.dateCreated ? new Date(b.dateCreated).getTime() : 0
        return bTime - aTime
      })
      .slice(0, RECENT_LIMIT)
  }, [commissions])

  const focusLine = useMemo(() => {
    if (pendingCount === 0) return 'No commission requests waiting right now.'
    if (pendingCount === 1) return '1 commission request is waiting for a reply.'
    return `${pendingCount} commission requests are waiting for a reply.`
  }, [pendingCount])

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
          acceptedCount > 0
            ? `${acceptedCount} accepted ${acceptedCount === 1 ? 'commission is' : 'commissions are'} still in progress`
            : 'No open orders right now',
        href: '/admin/orders',
        done: acceptedCount === 0,
      },
      {
        id: 'shop-listings',
        label: 'Update shop',
        detail:
          shopCount > 0
            ? 'Check pricing, availability, and mark sold listings'
            : 'Add your first listing',
        href: shopCount > 0 ? '/admin/shop' : '/admin/artworks/new?listing=shop',
        done: shopCount > 0,
      },
    ]
    return steps
  }, [pendingCount, acceptedCount, shopCount])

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

          <section className="admin-dash-card">
            <div className="admin-dash-card__header">
              <div>
                <h2 className="admin-dash-card__title font-display">Recent requests</h2>
                <p className="admin-dash-card__lede">
                  Newest commission inquiries from your site.
                </p>
              </div>
            </div>

            {loading ? (
              <ul className="admin-dash-requests" aria-hidden>
                {[1, 2, 3].map((key) => (
                  <li key={key} className="admin-dash-request admin-dash-request--skel">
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
            ) : recentRequests.length === 0 ? (
              <div className="admin-dash-empty">
                <p className="admin-dash-empty__text">No commission requests yet.</p>
                <Link href="/admin/commissions" className="browse-empty__action">
                  Open requests
                </Link>
              </div>
            ) : (
              <ul className="admin-dash-requests">
                {recentRequests.map((request) => {
                  const status = request.status?.trim() || 'New'
                  const piece = formatPieceTypeLabel(request.pieceType)
                  const details = [request.city, request.budgetRange, request.timeline]
                    .map((value) => value?.trim())
                    .filter((value): value is string => Boolean(value))
                  const name = `${request.firstName} ${request.lastName}`.trim() || 'Request'

                  return (
                    <li key={request.id}>
                      <Link
                        href={`/admin/commissions/${request.id}`}
                        className="admin-dash-request"
                        aria-label={`View request from ${name}, ${commissionStatusLabel(status)}`}
                      >
                        <div className="admin-dash-request__content">
                          <p className="admin-dash-request__name">{name}</p>
                          <p className="admin-dash-request__meta">
                            <span className="admin-dash-request__piece">{piece}</span>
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
                          <span className={commissionStatusBadgeClass(status)}>
                            {commissionStatusLabel(status)}
                          </span>
                          <span className="admin-dash-request__time">
                            {formatRequestDate(request.dateCreated)}
                          </span>
                        </div>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <section className="admin-dash-card">
            <div className="admin-dash-card__header">
              <div>
                <h2 className="admin-dash-card__title font-display">Manage the studio</h2>
                <p className="admin-dash-card__lede">
                  Jump into requests, shop, and portfolio from one place.
                </p>
              </div>
            </div>
            <div className="admin-dash-actions admin-dash-actions--grid">
              <Link
                href="/admin/commissions"
                className="btn-pill btn-pill--primary admin-dash-actions__btn"
              >
                Review requests
              </Link>
              <Link
                href="/admin/shop"
                className="btn-pill btn-pill--secondary admin-dash-actions__btn"
              >
                Manage shop
              </Link>
              <Link
                href="/admin/portfolio"
                className="btn-pill btn-pill--secondary admin-dash-actions__btn"
              >
                Manage portfolio
              </Link>
              <Link
                href="/admin/orders"
                className="btn-pill btn-pill--primary admin-dash-actions__btn"
              >
                View orders
              </Link>
            </div>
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
                <div className="admin-dash-metric">
                  <p className="admin-dash-metric__label">Total artwork</p>
                  <p className="admin-dash-metric__value font-display">{catalogCount}</p>
                </div>
                <div className="admin-dash-metric">
                  <p className="admin-dash-metric__label">Open requests</p>
                  <p className="admin-dash-metric__value font-display">
                    <Link href="/admin/commissions" className="admin-dash-metric__link">
                      {pendingCount}
                    </Link>
                  </p>
                </div>
                <div className="admin-dash-metric">
                  <p className="admin-dash-metric__label">Listings in shop</p>
                  <p className="admin-dash-metric__value font-display">
                    <Link href="/admin/shop" className="admin-dash-metric__link">
                      {shopCount}
                    </Link>
                  </p>
                </div>
                <div className="admin-dash-metric">
                  <p className="admin-dash-metric__label">Works in portfolio</p>
                  <p className="admin-dash-metric__value font-display">
                    <Link href="/admin/portfolio" className="admin-dash-metric__link">
                      {portfolioCount}
                    </Link>
                  </p>
                </div>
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
                        {step.done ? '✓' : ''}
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

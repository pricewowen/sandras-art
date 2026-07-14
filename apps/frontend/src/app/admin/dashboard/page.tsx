'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'

import { getArtworks, getCommissions } from '@/lib/api'
import { clearJwtToken, getJwtToken } from '@/lib/auth'
import { useAdminSiteView } from '@/hooks/useAdminSiteView'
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

function isPendingStatus(status: string): boolean {
  const normalized = status.trim().toLowerCase()
  return !normalized || normalized === 'pending' || normalized === 'new' || normalized === 'open'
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
    () => commissions.filter((item) => isPendingStatus(item.status ?? 'Pending')).length,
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
    const requestLabel =
      pendingCount === 1 ? '1 request waiting' : `${pendingCount} requests waiting`
    const catalogLabel =
      catalogCount === 1 ? '1 piece in the collection' : `${catalogCount} pieces in the collection`
    return `${requestLabel} and ${catalogLabel}.`
  }, [pendingCount, catalogCount])

  const nextSteps = useMemo(() => {
    const steps: { id: string; label: string; detail: string; href: string; done: boolean }[] = [
      {
        id: 'requests',
        label: 'Review commission requests',
        detail:
          pendingCount > 0
            ? `${pendingCount} waiting for a reply`
            : 'You are all caught up for now',
        href: '/admin/commissions',
        done: pendingCount === 0,
      },
      {
        id: 'collection',
        label: 'Update the collection',
        detail:
          catalogCount > 0
            ? 'Edit listings, pricing, or add a new piece'
            : 'Add your first artwork to the catalog',
        href: catalogCount > 0 ? '/admin/artworks' : '/admin/artworks/new',
        done: catalogCount > 0,
      },
      {
        id: 'shop-preview',
        label: 'Preview the public shop',
        detail: 'See how the shop looks to visitors',
        href: '/shop',
        done: false,
      },
    ]
    return steps
  }, [pendingCount, catalogCount])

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
              <Link href="/admin/commissions" className="browse-empty__action">
                View all
              </Link>
            </div>

            {loading ? (
              <ul className="admin-dash-requests" aria-hidden>
                {[1, 2, 3].map((key) => (
                  <li key={key} className="admin-dash-request admin-dash-request--skel">
                    <div className="skeleton admin-dash-skel admin-dash-skel--avatar" />
                    <div className="admin-dash-request__body">
                      <div className="skeleton admin-dash-skel admin-dash-skel--line" />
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
                  const status = request.status?.trim() || 'Pending'
                  return (
                    <li key={request.id}>
                      <Link
                        href={`/admin/commissions/${request.id}`}
                        className="admin-dash-request"
                      >
                        <span className="admin-dash-request__avatar" aria-hidden>
                          {(request.firstName?.[0] ?? '?').toUpperCase()}
                          {(request.lastName?.[0] ?? '').toUpperCase()}
                        </span>
                        <span className="admin-dash-request__body">
                          <span className="admin-dash-request__top">
                            <span className="admin-dash-request__name">
                              {request.firstName} {request.lastName}
                            </span>
                            <span className="admin-dash-request__time">
                              {formatRequestDate(request.dateCreated)}
                            </span>
                          </span>
                          <span className="admin-dash-request__meta">
                            <span>{request.pieceType || 'Commission inquiry'}</span>
                            <span
                              className={`admin-status-badge${
                                isPendingStatus(status)
                                  ? ' admin-status-badge--available'
                                  : ''
                              }`}
                            >
                              {status}
                            </span>
                          </span>
                        </span>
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
                  Open your request inbox or edit the collection.
                </p>
              </div>
            </div>
            <div className="admin-dash-actions">
              <Link
                href="/admin/commissions"
                className="btn-pill btn-pill--primary admin-dash-actions__btn"
              >
                Review requests
              </Link>
              <Link
                href="/admin/artworks"
                className="btn-pill btn-pill--secondary admin-dash-actions__btn"
              >
                Manage collection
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
                  <p className="admin-dash-metric__label">Total pieces</p>
                  <p className="admin-dash-metric__value font-display">{catalogCount}</p>
                </div>
                <div className="admin-dash-metric">
                  <p className="admin-dash-metric__label">Open requests</p>
                  <p className="admin-dash-metric__value font-display">{pendingCount}</p>
                </div>
                <div className="admin-dash-metric">
                  <p className="admin-dash-metric__label">Shop listings</p>
                  <p className="admin-dash-metric__value font-display">{shopCount}</p>
                </div>
                <div className="admin-dash-metric">
                  <p className="admin-dash-metric__label">Portfolio listings</p>
                  <p className="admin-dash-metric__value font-display">{portfolioCount}</p>
                </div>
              </div>
            )}
          </section>

          <section className="admin-dash-card">
            <h2 className="admin-dash-card__title font-display">Next steps</h2>
            <p className="admin-dash-card__lede">Suggested tasks to stay on top of studio work.</p>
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
  const { enterCustomerView } = useAdminSiteView()

  return (
    <section className="admin-dash-card">
      <div className="admin-dash-card__header">
        <div>
          <h2 className="admin-dash-card__title font-display">See the public site</h2>
          <p className="admin-dash-card__lede">
            Preview the site the way visitors see it. You stay signed in as admin. Use the banner to
            return here.
          </p>
        </div>
      </div>
      <div className="admin-dash-actions">
        <button
          type="button"
          className="btn-pill btn-pill--primary admin-dash-actions__btn"
          onClick={() => enterCustomerView('/')}
        >
          View site as customer
        </button>
      </div>
    </section>
  )
}

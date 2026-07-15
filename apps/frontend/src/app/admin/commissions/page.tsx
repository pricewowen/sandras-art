'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

import AdminDeskFiltersSidebar from '@/components/admin/AdminDeskFiltersSidebar'
import { CommissionStatusBadge } from '@/components/admin/AdminStatusBadge'
import AdminRowOpenArrow from '@/components/admin/AdminRowOpenArrow'
import CatalogPagination from '@/components/browse/CatalogPagination'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { useScrollResultsOnPageChange } from '@/hooks/useScrollResultsOnPageChange'
import { ADMIN_DESK_PAGE_SIZE } from '@/lib/adminDeskList'
import {
  collectDeskDateBounds,
  commissionDeskFiltersActive,
  emptyCommissionDeskFilters,
  matchesCommissionDeskFilters,
  sortDeskItems,
  type CommissionDeskFilters,
} from '@/lib/adminDeskFilters'
import { getCommissions } from '@/lib/api'
import { clearJwtToken, getJwtToken } from '@/lib/auth'
import { commissionStatusLabel } from '@/lib/commissionStatus'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import type { Commission } from '@/types'

export default function AdminCommissionsPage() {
  const router = useRouter()
  const [commissions, setCommissions] = useState<Commission[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const [filters, setFilters] = useState<CommissionDeskFilters>(
    emptyCommissionDeskFilters,
  )
  const [page, setPage] = useState(1)
  const resultsTopRef = useRef<HTMLDivElement>(null)

  const loadCommissions = useCallback(async () => {
    const token = getJwtToken()
    if (!token) return

    setLoading(true)
    setError('')

    try {
      const response = await getCommissions(token)
      setCommissions(response.data ?? [])
    } catch (err) {
      if (err instanceof Error && err.message === 'Unauthorized') {
        clearJwtToken()
        router.replace('/sign-in')
        return
      }
      setError('Your commission requests did not load. Try again.')
      setCommissions([])
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    void loadCommissions()
  }, [loadCommissions, retryCount])

  const dateBounds = useMemo(
    () => collectDeskDateBounds(commissions),
    [commissions],
  )

  const filtered = useMemo(() => {
    const matched = commissions.filter((item) =>
      matchesCommissionDeskFilters(item, filters),
    )
    return sortDeskItems(matched, filters.sort)
  }, [commissions, filters])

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

  const commitFilters = (next: CommissionDeskFilters) => {
    setFilters(next)
  }

  return (
    <div className="admin-browse-page">
      <ScrollReveal variant="fade-up">
        <header className="page-intro admin-browse-page__intro">
          <p className="subheading">Studio desk</p>
          <h1 className="page-intro__title font-display">Commission requests</h1>
          <p className="page-intro__lede">
            Review new inquiries and open a request to reply.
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
            mode="commissions"
            filters={filters}
            resultCount={filtered.length}
            dateBounds={dateBounds}
            onChange={commitFilters}
            onClear={() => commitFilters(emptyCommissionDeskFilters())}
          />

          <div className="browse-results" ref={resultsTopRef}>
            {commissions.length === 0 && !error ? (
              <p className="admin-empty">No commission requests yet.</p>
            ) : filtered.length === 0 ? (
              <div className="admin-dash-empty">
                <p className="admin-dash-empty__text">No requests match these filters.</p>
                {commissionDeskFiltersActive(filters) ? (
                  <button
                    type="button"
                    className="browse-empty__action"
                    onClick={() => commitFilters(emptyCommissionDeskFilters())}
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
                  {visible.map((c) => {
                    const name = `${c.firstName} ${c.lastName}`.trim() || 'Client'
                    return (
                      <li key={c.id}>
                        <Link
                          href={`/admin/commissions/${c.id}`}
                          className="admin-portfolio-row admin-portfolio-row--plain"
                          aria-label={`View request from ${name}, ${commissionStatusLabel(c.status)}`}
                        >
                          <div className="admin-portfolio-row__meta">
                            <div className="admin-portfolio-row__primary">
                              <p className="admin-portfolio-row__title font-display">
                                {name}
                              </p>
                              {c.email ? (
                                <p className="admin-portfolio-row__detail">{c.email}</p>
                              ) : null}
                            </div>
                            <p className="admin-portfolio-row__detail admin-portfolio-row__aside">
                              {formatRelativeDay(c.dateCreated)}
                            </p>
                          </div>
                          <div className="admin-portfolio-row__actions">
                            <CommissionStatusBadge status={c.status} />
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

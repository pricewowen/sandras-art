'use client'

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'

import CatalogPagination from '@/components/browse/CatalogPagination'
import { useScrollResultsOnPageChange } from '@/hooks/useScrollResultsOnPageChange'
import { ADMIN_DESK_PAGE_SIZE } from '@/lib/browse/catalogPagination'
import { clearJwtToken, getJwtToken } from '@/lib/auth'
import { collectDeskDateBounds } from '@/lib/adminDeskFilters'

export type AdminDeskFiltersRenderProps<F> = {
  filters: F
  resultCount: number
  dateBounds: { min?: string; max?: string }
  onChange: (next: F) => void
  onClear: () => void
}

type AdminDeskListPageProps<T extends { dateCreated?: string }, F> = {
  title: string
  lede: string
  emptyMessage: string
  noMatchMessage: string
  loadErrorMessage: string
  load: (token: string) => Promise<T[]>
  emptyFilters: () => F
  filtersActive: (filters: F) => boolean
  filterAndSort: (items: T[], filters: F) => T[]
  renderFilters: (props: AdminDeskFiltersRenderProps<F> & { items: T[] }) => ReactNode
  renderRow: (item: T) => ReactNode
}

export default function AdminDeskListPage<T extends { dateCreated?: string }, F>({
  title,
  lede,
  emptyMessage,
  noMatchMessage,
  loadErrorMessage,
  load,
  emptyFilters,
  filtersActive,
  filterAndSort,
  renderFilters,
  renderRow,
}: AdminDeskListPageProps<T, F>) {
  const router = useRouter()
  const [items, setItems] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const [filters, setFilters] = useState<F>(emptyFilters)
  const [page, setPage] = useState(1)
  const resultsTopRef = useRef<HTMLDivElement>(null)

  const loadItems = useCallback(async () => {
    const token = getJwtToken()
    if (!token) return

    setLoading(true)
    setError('')

    try {
      const next = await load(token)
      setItems(next)
    } catch (err) {
      if (err instanceof Error && err.message === 'Unauthorized') {
        clearJwtToken()
        router.replace('/sign-in')
        return
      }
      setError(loadErrorMessage)
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [load, loadErrorMessage, router])

  useEffect(() => {
    void loadItems()
  }, [loadItems, retryCount])

  const dateBounds = useMemo(() => collectDeskDateBounds(items), [items])
  const filtered = useMemo(
    () => filterAndSort(items, filters),
    [filterAndSort, filters, items],
  )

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

  const commitFilters = (next: F) => {
    setFilters(next)
  }

  return (
    <div className="admin-browse-page">
      <header className="page-intro admin-browse-page__intro">
        <p className="subheading">Studio desk</p>
        <h1 className="page-intro__title font-display">{title}</h1>
        <p className="page-intro__lede">{lede}</p>
      </header>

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
            <ul className="admin-desk-list" aria-hidden>
              {Array.from({ length: 4 }, (_, i) => (
                <li
                  key={i}
                  className="admin-desk-row admin-desk-row--plain admin-desk-row--skel"
                >
                  <div className="admin-desk-row__meta">
                    <div className="admin-desk-row__primary">
                      <div className="skeleton admin-dash-skel admin-dash-skel--line" />
                      <div className="skeleton admin-dash-skel admin-dash-skel--line-sm" />
                    </div>
                    <p className="admin-desk-row__aside" />
                  </div>
                  <div className="admin-desk-row__actions">
                    <div className="skeleton admin-dash-skel admin-dash-skel--badge" />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div className="browse-layout admin-catalog">
          {renderFilters({
            items,
            filters,
            resultCount: filtered.length,
            dateBounds,
            onChange: commitFilters,
            onClear: () => commitFilters(emptyFilters()),
          })}

          <div className="browse-results" ref={resultsTopRef}>
            {items.length === 0 && !error ? (
              <p className="admin-empty">{emptyMessage}</p>
            ) : filtered.length === 0 ? (
              <div className="admin-dash-empty">
                <p className="admin-dash-empty__text">{noMatchMessage}</p>
                {filtersActive(filters) ? (
                  <button
                    type="button"
                    className="browse-empty__action"
                    onClick={() => commitFilters(emptyFilters())}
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

                <ul className="admin-desk-list">{visible.map(renderRow)}</ul>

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

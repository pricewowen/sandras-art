'use client'

// Generic desk list shell. JWT load, filters, pagination for commissions and orders.
// Data hop: getJwtToken then page load callback then in-memory filterAndSort then row render.
// Optional headerActions render in the results toolbar like listings Add.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'

import CatalogPagination from '@/components/browse/CatalogPagination'
import BrowseResultsQuery from '@/components/browse/BrowseResultsQuery'
import BrowseResultsSearch from '@/components/browse/BrowseResultsSearch'
import { CATALOG_PAGE_SIZE } from '@/lib/browse/catalogPagination'
import { clearJwtToken, getJwtToken } from '@/lib/auth'
import { collectDeskDateBounds } from '@/lib/adminDeskFilters'
import { scheduleScrollResultsUnderHeader } from '@/lib/scrollResultsUnderHeader'

type AdminDeskFiltersRenderProps<F> = {
  filters: F
  resultCount: number
  dateBounds: { min?: string; max?: string }
  onChange: (next: F) => void
  onClear: () => void
}

type AdminDeskListPageProps<T extends { dateCreated?: string }, F> = {
  title: string
  // Defaults to Studio desk. Account pages pass Account.
  subheading?: string
  lede: string
  emptyMessage: string
  noMatchMessage: string
  loadErrorMessage: string
  // Optional actions in the results toolbar (e.g. Add admin), matching listings.
  headerActions?: ReactNode
  // Optional noun for the range line when the list is empty (e.g. accounts).
  resultNounPlural?: string
  // Optional free-text query from filters for the Results for banner.
  getSearchQuery?: (filters: F) => string
  // Optional results-column search (above Showing), e.g. User Search.
  search?: {
    id: string
    label: string
    placeholder?: string
    value: (filters: F) => string
    onChange: (filters: F, query: string) => F
  }
  // Page supplies gateway fetch. Usually getCommissions or getOrders with JWT.
  load: (token: string) => Promise<T[]>
  emptyFilters: () => F
  filtersActive: (filters: F) => boolean
  filterAndSort: (items: T[], filters: F) => T[]
  renderFilters: (props: AdminDeskFiltersRenderProps<F> & { items: T[] }) => ReactNode
  renderRow: (item: T) => ReactNode
}

export default function AdminDeskListPage<T extends { dateCreated?: string }, F>({
  title,
  subheading = 'Studio desk',
  lede,
  emptyMessage,
  noMatchMessage,
  loadErrorMessage,
  headerActions,
  resultNounPlural,
  getSearchQuery,
  search,
  load,
  emptyFilters,
  filtersActive,
  filterAndSort,
  renderFilters,
  renderRow,
}: AdminDeskListPageProps<T, F>) {
  const router = useRouter()
  // Full gateway list stays in memory. Filters and pagination slice locally.
  const [items, setItems] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  // Bumping retryCount re-runs loadItems after a soft failure.
  const [retryCount, setRetryCount] = useState(0)
  const [filters, setFilters] = useState<F>(emptyFilters)
  const [page, setPage] = useState(1)
  const resultsTopRef = useRef<HTMLDivElement>(null)
  // True after pagination so the results scroll under the sticky header.
  const shouldScrollRef = useRef(false)

  // Cookie JWT unlocks the page load callback which fills the in-memory desk list.
  const loadItems = useCallback(async () => {
    const token = getJwtToken()
    if (!token) return

    setLoading(true)
    setError('')

    try {
      const next = await load(token)
      setItems(next)
    } catch (err) {
      // Auth failure clears session cookie and sends admin back to sign in.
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

  // Filters and sort run on the full loaded list. Date bounds come from those rows.
  const dateBounds = useMemo(() => collectDeskDateBounds(items), [items])
  const filtered = useMemo(
    () => filterAndSort(items, filters),
    [filterAndSort, filters, items],
  )

  // Pagination windows the filtered rows so the sidebar count stays global.
  const totalPages = Math.max(1, Math.ceil(filtered.length / CATALOG_PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageStart = (safePage - 1) * CATALOG_PAGE_SIZE
  const visible = filtered.slice(pageStart, pageStart + CATALOG_PAGE_SIZE)

  const onPageChange = useCallback((nextPage: number) => {
    shouldScrollRef.current = true
    setPage(nextPage)
  }, [])

  useEffect(() => {
    if (!shouldScrollRef.current) return
    shouldScrollRef.current = false
    return scheduleScrollResultsUnderHeader(resultsTopRef.current)
  }, [safePage, pageStart])

  // Filter changes jump back to page 1 so an empty page window is not left open.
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
        <p className="subheading">{subheading}</p>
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
        // Skeleton layout matches sidebar plus row list while JWT load runs.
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
            {search ? (
              <BrowseResultsSearch
                id={search.id}
                label={search.label}
                placeholder={search.placeholder}
                value={search.value(filters)}
                onChange={(query) => commitFilters(search.onChange(filters, query))}
              />
            ) : (
              <BrowseResultsQuery
                queries={
                  getSearchQuery?.(filters).trim()
                    ? [getSearchQuery(filters).trim()]
                    : []
                }
              />
            )}
            <div className="browse-results__toolbar admin-catalog__toolbar">
              <p className="admin-catalog__range" aria-live="polite">
                {filtered.length === 0
                  ? resultNounPlural
                    ? `0 ${resultNounPlural}`
                    : '0'
                  : `Showing ${pageStart + 1} to ${Math.min(
                      pageStart + CATALOG_PAGE_SIZE,
                      filtered.length,
                    )} of ${filtered.length}`}
              </p>
              {headerActions ? (
                <div className="admin-catalog__toolbar-actions">{headerActions}</div>
              ) : null}
            </div>

            {items.length === 0 && !error ? (
              <p className="admin-empty">{emptyMessage}</p>
            ) : filtered.length === 0 ? (
              <div className="browse-empty">
                <p className="browse-empty__title">
                  {noMatchMessage.replace(/\.$/, '')}
                </p>
                <p className="browse-empty__lede">
                  Adjust or clear your filters.
                </p>
                <div className="browse-empty__actions">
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
              </div>
            ) : (
              <>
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

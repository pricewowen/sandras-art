'use client'

// Commission request list. JWT getCommissions through gateway then in-memory filters.
// Row hop: requestPublicPath link then commission detail for offer or decline.
import Link from 'next/link'
import { useCallback } from 'react'

import AdminDeskFiltersSidebar from '@/components/admin/AdminDeskFiltersSidebar'
import AdminDeskListPage from '@/components/admin/AdminDeskListPage'
import AdminRowOpenArrow from '@/components/admin/AdminRowOpenArrow'
import { CommissionStatusBadge } from '@/components/admin/AdminStatusBadge'
import {
  commissionDeskFiltersActive,
  emptyCommissionDeskFilters,
  matchesCommissionDeskFilters,
  sortDeskItems,
  type CommissionDeskFilters,
} from '@/lib/adminDeskFilters'
import { getCommissions } from '@/lib/api'
import { assigneeListLabel } from '@/lib/assignedAdmin'
import { commissionStatusLabel } from '@/lib/commissionStatus'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import { paymentStatusLabel } from '@/lib/paymentStatus'
import { requestNumberLabel, requestPublicPath } from '@/lib/publicRef'
import type { Commission } from '@/types'

export default function AdminCommissionsPage() {
  // Tokened list response becomes the desk's source rows.
  const load = useCallback(async (token: string) => {
    const response = await getCommissions(token)
    // Soft fail when commission service is down. Empty desk without error overlay.
    if (response.success === false) return []
    return response.data ?? []
  }, [])

  // Sidebar filters match in memory then sort before the shared page slices.
  const filterAndSort = useCallback(
    (items: Commission[], filters: CommissionDeskFilters) => {
      const matched = items.filter((item) =>
        matchesCommissionDeskFilters(item, filters),
      )
      return sortDeskItems(matched, filters.sort)
    },
    [],
  )

  return (
    <AdminDeskListPage
      title="Commission requests"
      lede="Review the brief. Send a short accept or decline."
      emptyMessage="No commission requests yet."
      noMatchMessage="No requests match these filters."
      loadErrorMessage="Commission requests did not load. Try again."
      load={load}
      emptyFilters={emptyCommissionDeskFilters}
      filtersActive={commissionDeskFiltersActive}
      filterAndSort={filterAndSort}
      search={{
        id: 'requests-query',
        label: 'Request Search',
        placeholder: 'Name, email, or request number',
        value: (f) => f.query,
        onChange: (f, query) => ({ ...f, query }),
      }}
      renderFilters={({ filters, resultCount, dateBounds, onChange, onClear, items }) => (
        <AdminDeskFiltersSidebar
          mode="commissions"
          filters={filters}
          resultCount={resultCount}
          dateBounds={dateBounds}
          previewCount={(draft) => filterAndSort(items, draft).length}
          onChange={onChange}
          onClear={onClear}
        />
      )}
      renderRow={(c) => {
        const name = `${c.firstName} ${c.lastName}`.trim() || 'Client'
        // Row links to detail page for Send offer or Decline.
        return (
          <li key={c.id}>
            <Link
              href={`/admin/commissions/${requestPublicPath(c)}`}
              className="admin-desk-row admin-desk-row--plain"
              aria-label={`View ${requestNumberLabel(c)} from ${name}, ${commissionStatusLabel(c.status)}, ${paymentStatusLabel(c.paidAt)}`}
            >
              <div className="admin-desk-row__meta">
                <div className="admin-desk-row__primary">
                  <p className="admin-desk-row__title font-display">
                    {requestNumberLabel(c)}
                  </p>
                  <p className="admin-desk-row__detail">
                    {[
                      name,
                      c.email?.trim(),
                      paymentStatusLabel(c.paidAt),
                      assigneeListLabel(c),
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
                <p className="admin-desk-row__detail admin-desk-row__aside">
                  {formatRelativeDay(c.dateCreated)}
                </p>
              </div>
              <div className="admin-desk-row__actions">
                <CommissionStatusBadge status={c.status} />
                <AdminRowOpenArrow />
              </div>
            </Link>
          </li>
        )
      }}
    />
  )
}

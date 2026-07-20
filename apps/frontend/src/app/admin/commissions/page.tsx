'use client'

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
import { commissionStatusLabel } from '@/lib/commissionStatus'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import type { Commission } from '@/types'

export default function AdminCommissionsPage() {
  // Tokened list response becomes the desk's source rows.
  const load = useCallback(async (token: string) => {
    const response = await getCommissions(token)
    // Soft-fail when commission-service is down — empty desk, no thrown Error / overlay.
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
      lede="Review new inquiries and open a request to reply."
      emptyMessage="No commission requests yet."
      noMatchMessage="No requests match these filters."
      loadErrorMessage="Your commission requests did not load. Try again."
      load={load}
      emptyFilters={emptyCommissionDeskFilters}
      filtersActive={commissionDeskFiltersActive}
      filterAndSort={filterAndSort}
      renderFilters={({ filters, resultCount, dateBounds, onChange, onClear }) => (
        <AdminDeskFiltersSidebar
          mode="commissions"
          filters={filters}
          resultCount={resultCount}
          dateBounds={dateBounds}
          onChange={onChange}
          onClear={onClear}
        />
      )}
      renderRow={(c) => {
        const name = `${c.firstName} ${c.lastName}`.trim() || 'Client'
        return (
          <li key={c.id}>
            <Link
              href={`/admin/commissions/${c.id}`}
              className="admin-desk-row admin-desk-row--plain"
              aria-label={`View request #${c.id} from ${name}, ${commissionStatusLabel(c.status)}`}
            >
              <div className="admin-desk-row__meta">
                <div className="admin-desk-row__primary">
                  <p className="admin-desk-row__title font-display">
                    Request #{c.id}
                  </p>
                  <p className="admin-desk-row__detail">
                    {[name, c.email?.trim()].filter(Boolean).join(' · ')}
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

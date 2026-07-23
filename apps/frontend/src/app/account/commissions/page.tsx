'use client'

// Signed-in customer commission list. Same filters and pagination as the admin desk.
import Link from 'next/link'
import { useCallback } from 'react'

import AdminDeskFiltersSidebar from '@/components/admin/AdminDeskFiltersSidebar'
import AdminDeskListPage from '@/components/admin/AdminDeskListPage'
import AdminRowOpenArrow from '@/components/admin/AdminRowOpenArrow'
import { CustomerCommissionStatusBadge } from '@/components/admin/AdminStatusBadge'
import { homeSectionAttrs } from '@/components/home/homeBand'
import {
  commissionDeskFiltersActive,
  emptyCommissionDeskFilters,
  matchesCommissionDeskFilters,
  sortDeskItems,
  type CommissionDeskFilters,
} from '@/lib/adminDeskFilters'
import { getMyCommissions } from '@/lib/api'
import { customerCommissionStatusLabel } from '@/lib/commissionStatus'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import { requestNumberLabel, requestPublicPath } from '@/lib/publicRef'
import type { Commission } from '@/types'

function requestTitle(commission: Commission): string {
  return commission.pieceType?.trim() || 'Commission request'
}

export default function CustomerCommissionsPage() {
  // Same band + container frame as account settings and request detail.
  const { className: bandClass } = homeSectionAttrs('light')

  const load = useCallback(async (token: string) => {
    const response = await getMyCommissions(token)
    if (response.success === false) return []
    return response.data ?? []
  }, [])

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
    <section className={bandClass}>
      <div className="container-page">
        <AdminDeskListPage
          subheading="Account"
          title="Your requests"
          lede="Commission requests and studio replies."
          emptyMessage="No commission requests yet."
          noMatchMessage="No requests match these filters."
          loadErrorMessage="Your requests did not load. Try again."
          load={load}
          emptyFilters={emptyCommissionDeskFilters}
          filtersActive={commissionDeskFiltersActive}
          filterAndSort={filterAndSort}
          renderFilters={({ filters, resultCount, dateBounds, onChange, onClear }) => (
            <AdminDeskFiltersSidebar
              mode="commissions"
              audience="customer"
              filters={filters}
              resultCount={resultCount}
              dateBounds={dateBounds}
              onChange={onChange}
              onClear={onClear}
            />
          )}
          renderRow={(commission) => {
            const path = requestPublicPath(commission)
            const number = requestNumberLabel(commission)
            const title = requestTitle(commission)
            const secondary = [
              number,
              commission.dimensions?.trim() || commission.budgetRange?.trim(),
              formatRelativeDay(commission.dateCreated),
            ]
              .map((value) => value?.trim())
              .filter((value): value is string => Boolean(value))
              .join(' · ')

            return (
              <li key={commission.id}>
                <Link
                  href={`/account/commissions/${path}`}
                  className="admin-desk-row admin-desk-row--plain"
                  aria-label={`View request ${number}, ${customerCommissionStatusLabel(commission.status)}`}
                >
                  <div className="admin-desk-row__meta">
                    <div className="admin-desk-row__primary">
                      <p className="admin-desk-row__title font-display">{title}</p>
                      {secondary ? (
                        <p className="admin-desk-row__detail">{secondary}</p>
                      ) : null}
                    </div>
                  </div>
                  <div className="admin-desk-row__actions">
                    <CustomerCommissionStatusBadge status={commission.status} />
                    <AdminRowOpenArrow />
                  </div>
                </Link>
              </li>
            )
          }}
        />
      </div>
    </section>
  )
}

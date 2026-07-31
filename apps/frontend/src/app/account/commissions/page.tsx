'use client'

// Signed-in customer commission list. Same filters and pagination as the admin desk.
// Data hop: AdminDeskListPage then getMyCommissions then HttpOnly cookie via BFF then gateway then commission-service.
// Browser never attaches a Bearer header. Nested under account/layout.tsx so missing session already redirected to /sign-in.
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
} from '@/lib/admin'
import { getMyCommissions } from '@/lib/api'
import { customerCommissionStatusLabel } from '@/lib/status'
import { formatBudgetRangeLabel } from '@/lib/format'
import { formatRelativeDay } from '@/lib/format'
import { paymentStatusLabel } from '@/lib/status'
import { requestNumberLabel, requestPublicPath } from '@/lib/refs'
import type { Commission } from '@/types'

export default function CustomerCommissionsPage() {
  // Same band + container frame as account settings and request detail.
  const { className: bandClass } = homeSectionAttrs('light')

  // AdminDeskListPage calls this after mount. Session is the HttpOnly cookie via BFF.
  const load = useCallback(async () => {
    const response = await getMyCommissions()
    // Soft empty vs hard fail: success false becomes a thrown error for the desk banner.
    if (response.success === false) {
      throw new Error(response.message || 'Your requests did not load. Try again.')
    }
    return response.data ?? []
  }, [])

  // Client-side filter and sort. Matches the admin commissions desk helpers.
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
          lede="Commission requests and your initial studio reply."
          emptyMessage="No commission requests yet."
          noMatchMessage="No requests match these filters."
          loadErrorMessage="Your requests did not load. Try again."
          // Resource 401 keeps the customer session. Layout AuthGate already handles sign-out.
          clearSessionOnUnauthorized={false}
          load={load}
          emptyFilters={emptyCommissionDeskFilters}
          filtersActive={commissionDeskFiltersActive}
          filterAndSort={filterAndSort}
          getSearchQuery={(f) => f.query}
          renderFilters={({ filters, resultCount, dateBounds, onChange, onClear, items }) => (
            <AdminDeskFiltersSidebar
              mode="commissions"
              audience="customer"
              filters={filters}
              resultCount={resultCount}
              dateBounds={dateBounds}
              // Live preview count while the sheet draft filters change.
              previewCount={(draft) => filterAndSort(items, draft).length}
              onChange={onChange}
              onClear={onClear}
            />
          )}
          renderRow={(commission) => {
            // Public path prefers SR ref when present for stable customer URLs.
            const path = requestPublicPath(commission)
            const title = requestNumberLabel(commission)
            // Secondary line joins piece, size or budget, payment, and relative day.
            const secondary = [
              commission.pieceType?.trim(),
              commission.dimensions?.trim() ||
                formatBudgetRangeLabel(commission.budgetRange) ||
                null,
              paymentStatusLabel(commission.paidAt),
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
                  aria-label={`View ${title}, ${customerCommissionStatusLabel(commission.status)}, ${paymentStatusLabel(commission.paidAt)}`}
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

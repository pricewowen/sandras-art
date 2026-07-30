// Filter, sort, and match helpers for the admin and account commission desk sidebars.
// List data already loaded from commission-service. These helpers only narrow in-memory rows.
import {
  commissionStatusKind,
  type CommissionStatusKind,
} from '@/lib/status'
import { inDateRange, toggleValue, type AdminListFilterOption, type DeskSort } from './deskFiltersShared'
import {
  commissionDeskSearchParts,
  matchesDeskQuery,
} from '@/lib/search/deskSearchText'
import type { Commission } from '@/types'

// Status chips shown in the commission desk filter panel (admin wording).
// Values match commissionStatusKind output from commission-service status strings.
export const COMMISSION_STATUS_FILTER_OPTIONS: readonly AdminListFilterOption<CommissionStatusKind>[] =
  [
    { value: 'new', label: 'Needs reply' },
    { value: 'awaiting-payment', label: 'Awaiting payment' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'closed', label: 'Closed' },
  ]

// Same kinds with customer-facing labels for /account/commissions.
export const CUSTOMER_COMMISSION_STATUS_FILTER_OPTIONS: readonly AdminListFilterOption<CommissionStatusKind>[] =
  [
    { value: 'new', label: 'Submitted' },
    { value: 'awaiting-payment', label: 'Offer ready' },
    { value: 'in-progress', label: 'In progress' },
    { value: 'closed', label: 'Closed' },
  ]

// Commission sidebar filter state. Empty statuses means show every kind.
export type CommissionDeskFilters = {
  // Empty means every status kind stays visible.
  statuses: CommissionStatusKind[]
  sort: DeskSort
  // Optional yyyy-MM-dd bounds. Undefined means that side of the range is open.
  dateFrom?: string
  dateTo?: string
  // Free-text box. Joined haystack comes from commissionDeskSearchParts.
  query: string
}

// Fresh commission filters with newest-first sort and no chips selected.
export function emptyCommissionDeskFilters(): CommissionDeskFilters {
  // dateFrom and dateTo stay undefined so the range starts fully open.
  return {
    statuses: [],
    sort: 'newest',
    query: '',
  }
}

// True when any non-default filter is applied on the commission desk.
export function commissionDeskFiltersActive(filters: CommissionDeskFilters): boolean {
  return (
    filters.statuses.length > 0 ||
    filters.sort === 'oldest' ||
    Boolean(filters.dateFrom) ||
    Boolean(filters.dateTo) ||
    Boolean(filters.query.trim())
  )
}

// Count active filters for badges. Sort can be excluded on mobile sheet chip counts.
export function countActiveCommissionDeskFilters(
  filters: CommissionDeskFilters,
  options?: { excludeSort?: boolean },
): number {
  let count = filters.statuses.length
  // Date from/to counts as a single active filter pair.
  if (filters.dateFrom || filters.dateTo) count += 1
  if (filters.query.trim()) count += 1
  // Mobile sheets often show sort separately, so callers can exclude it here.
  if (!options?.excludeSort && filters.sort === 'oldest') count += 1
  return count
}

// Immutable update when a commission status chip is clicked.
export function toggleCommissionStatus(
  filters: CommissionDeskFilters,
  value: CommissionStatusKind,
): CommissionDeskFilters {
  // Spreads so React state setters see a new object reference.
  return { ...filters, statuses: toggleValue(filters.statuses, value) }
}

// Status kinds plus date range decide which commission rows survive the sidebar.
export function matchesCommissionDeskFilters(
  item: Commission,
  filters: CommissionDeskFilters,
): boolean {
  // Empty statuses array means every kind stays visible.
  if (
    filters.statuses.length > 0 &&
    !filters.statuses.includes(commissionStatusKind(item.status))
  ) {
    return false
  }
  // dateCreated from commission-service becomes the calendar-day range check.
  if (!inDateRange(item.dateCreated, filters.dateFrom, filters.dateTo)) {
    return false
  }
  // Free-text query uses the joined haystack from deskSearchText.
  if (!matchesDeskQuery(filters.query, commissionDeskSearchParts(item))) {
    return false
  }
  return true
}

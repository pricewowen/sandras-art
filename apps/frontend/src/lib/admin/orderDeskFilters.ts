// Filter, sort, and match helpers for the admin and account order desk sidebars.
// List data already loaded from order-service. These helpers only narrow the in-memory rows.
import { inDateRange, toggleValue, type AdminListFilterOption, type DeskSort } from './deskFiltersShared'
import {
  orderStatusKind,
  type OrderStatusKind,
} from '@/lib/status'
import {
  matchesDeskQuery,
  orderDeskSearchParts,
} from '@/lib/search/deskSearchText'
import type { ShopOrder } from '@/types'

// Status chips shown in the order desk filter panel (admin wording).
// Values match orderStatusKind output from order-service status strings.
export const ORDER_STATUS_FILTER_OPTIONS: readonly AdminListFilterOption<OrderStatusKind>[] =
  [
    { value: 'pending', label: 'Pending' },
    { value: 'preparing', label: 'Preparing' },
    { value: 'ready', label: 'Ready' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
  ]

// Account order filters: same Calgary pickup/drop-off wording as the admin chips.
export const CUSTOMER_ORDER_STATUS_FILTER_OPTIONS: readonly AdminListFilterOption<OrderStatusKind>[] =
  [
    { value: 'pending', label: 'Pending' },
    { value: 'preparing', label: 'Preparing' },
    { value: 'ready', label: 'Ready' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
  ]

// Order sidebar filter state, including optional price slider thumbs.
export type OrderDeskFilters = {
  // Empty means every status kind stays visible.
  statuses: OrderStatusKind[]
  sort: DeskSort
  // Optional yyyy-MM-dd bounds. Undefined means that side of the range is open.
  dateFrom?: string
  dateTo?: string
  // CAD totalAmount thumbs. Undefined means use list-derived priceBounds.
  minPrice?: number
  maxPrice?: number
  // Free-text box. Joined haystack comes from orderDeskSearchParts.
  query: string
}

// Default slider bounds before list-derived bounds are computed.
export const ORDER_PRICE_FLOOR = 0
export const ORDER_PRICE_CEILING = 10000
export const ORDER_PRICE_STEP = 50

// Fresh order filters with newest-first sort and no chips or price thumbs set.
export function emptyOrderDeskFilters(): OrderDeskFilters {
  // Price and date keys stay undefined so matchers use open defaults.
  return {
    statuses: [],
    sort: 'newest',
    query: '',
  }
}

// True when any non-default filter is applied on the order desk.
export function orderDeskFiltersActive(filters: OrderDeskFilters): boolean {
  return (
    filters.statuses.length > 0 ||
    filters.sort === 'oldest' ||
    Boolean(filters.dateFrom) ||
    Boolean(filters.dateTo) ||
    filters.minPrice != null ||
    filters.maxPrice != null ||
    Boolean(filters.query.trim())
  )
}

// Badge count for active order filters. Sort can be excluded on mobile sheets.
export function countActiveOrderDeskFilters(
  filters: OrderDeskFilters,
  options?: { excludeSort?: boolean },
): number {
  let count = filters.statuses.length
  // Date from/to counts as a single active filter pair.
  if (filters.dateFrom || filters.dateTo) count += 1
  // Either thumb set counts as one price filter for the badge.
  if (filters.minPrice != null || filters.maxPrice != null) count += 1
  if (filters.query.trim()) count += 1
  if (!options?.excludeSort && filters.sort === 'oldest') count += 1
  return count
}

// Build the price slider floor and ceiling from totals already in the list.
export function collectOrderPriceBounds(orders: ShopOrder[]): {
  min: number
  max: number
} {
  if (orders.length === 0) {
    // Empty list keeps the hard-coded slider range usable.
    return { min: ORDER_PRICE_FLOOR, max: ORDER_PRICE_CEILING }
  }
  let min = Number.POSITIVE_INFINITY
  let max = 0
  for (const order of orders) {
    // totalAmount is CAD from order-service on each ShopOrder row.
    const amount = Number(order.totalAmount)
    if (!Number.isFinite(amount)) continue
    min = Math.min(min, amount)
    max = Math.max(max, amount)
  }
  if (!Number.isFinite(min)) min = ORDER_PRICE_FLOOR
  const step = ORDER_PRICE_STEP
  return {
    // Snap outward to step ticks so dual-thumb values stay on the grid.
    min: Math.max(
      ORDER_PRICE_FLOOR,
      Math.floor(min / step) * step,
    ),
    max: Math.min(
      ORDER_PRICE_CEILING,
      // Ensure at least one step of travel even when every total is identical.
      Math.max(Math.ceil(max / step) * step, min + step),
    ),
  }
}

// Immutable update when an order status chip is clicked.
export function toggleOrderStatus(
  filters: OrderDeskFilters,
  value: OrderStatusKind,
): OrderDeskFilters {
  // New object reference so React desk state setters detect the change.
  return { ...filters, statuses: toggleValue(filters.statuses, value) }
}

// Status, date, price, and query decide which order rows survive the sidebar.
export function matchesOrderDeskFilters(
  item: ShopOrder,
  filters: OrderDeskFilters,
  priceBounds: { min: number; max: number },
): boolean {
  // Empty statuses array means every kind stays visible.
  if (
    filters.statuses.length > 0 &&
    !filters.statuses.includes(orderStatusKind(item.status))
  ) {
    return false
  }
  // dateCreated from order-service becomes the calendar-day range check.
  if (!inDateRange(item.dateCreated, filters.dateFrom, filters.dateTo)) {
    return false
  }
  const amount = Number(item.totalAmount)
  // Non-numeric totals never survive the price filter.
  if (!Number.isFinite(amount)) return false
  // Unset thumbs fall back to the list-derived bounds so the slider starts open.
  const min =
    filters.minPrice != null ? filters.minPrice : priceBounds.min
  const max =
    filters.maxPrice != null ? filters.maxPrice : priceBounds.max
  if (amount < min || amount > max) return false
  // Free-text query uses the joined haystack from deskSearchText.
  if (!matchesDeskQuery(filters.query, orderDeskSearchParts(item))) {
    return false
  }
  return true
}

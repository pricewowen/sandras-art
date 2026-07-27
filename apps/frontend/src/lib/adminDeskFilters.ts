// Filter, sort, and match helpers for admin commission and order desk sidebars.
import { listedTime } from '@/lib/listedTime'
import {
  commissionStatusKind,
  type CommissionStatusKind,
} from '@/lib/commissionStatus'
import {
  orderStatusKind,
  type OrderStatusKind,
} from '@/lib/orderStatus'
import type { Commission, ShopOrder } from '@/types'

// One chip in a multi-select status filter panel.
export type AdminListFilterOption<T extends string = string> = {
  value: T
  label: string
}

// Newest or oldest by dateCreated on desk sidebars.
export type DeskSort = 'newest' | 'oldest'

// Sort radio options shared by commission and order desks.
export const DESK_SORT_OPTIONS: { value: DeskSort; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
]

// Status chips shown in the commission desk filter panel (admin wording).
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

// Status chips shown in the order desk filter panel (admin wording).
export const ORDER_STATUS_FILTER_OPTIONS: readonly AdminListFilterOption<OrderStatusKind>[] =
  [
    { value: 'pending', label: 'Pending' },
    { value: 'preparing', label: 'Preparing' },
    { value: 'ready', label: 'Ready' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
  ]

// Account order filters: same Calgary pickup/drop-off wording.
export const CUSTOMER_ORDER_STATUS_FILTER_OPTIONS: readonly AdminListFilterOption<OrderStatusKind>[] =
  [
    { value: 'pending', label: 'Pending' },
    { value: 'preparing', label: 'Preparing' },
    { value: 'ready', label: 'Ready' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
  ]

// Commission sidebar filter state. Empty statuses means show every kind.
export type CommissionDeskFilters = {
  statuses: CommissionStatusKind[]
  sort: DeskSort
  dateFrom?: string
  dateTo?: string
  query: string
}

// Order sidebar filter state, including optional price slider thumbs.
export type OrderDeskFilters = {
  statuses: OrderStatusKind[]
  sort: DeskSort
  dateFrom?: string
  dateTo?: string
  minPrice?: number
  maxPrice?: number
  query: string
}

// Default slider bounds before list-derived bounds are computed.
export const ORDER_PRICE_FLOOR = 0
export const ORDER_PRICE_CEILING = 10000
export const ORDER_PRICE_STEP = 50

// Fresh commission filters with newest-first sort and no chips selected.
export function emptyCommissionDeskFilters(): CommissionDeskFilters {
  return {
    statuses: [],
    sort: 'newest',
    query: '',
  }
}

// Fresh order filters with newest-first sort and no chips or price thumbs set.
export function emptyOrderDeskFilters(): OrderDeskFilters {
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

/** Count active filters for badges. Sort can be excluded (mobile sheet chip count). */
export function countActiveCommissionDeskFilters(
  filters: CommissionDeskFilters,
  options?: { excludeSort?: boolean },
): number {
  let count = filters.statuses.length
  // Date from/to counts as a single active filter pair.
  if (filters.dateFrom || filters.dateTo) count += 1
  if (filters.query.trim()) count += 1
  if (!options?.excludeSort && filters.sort === 'oldest') count += 1
  return count
}

// Same badge count rules for orders, plus one for a narrowed price range.
export function countActiveOrderDeskFilters(
  filters: OrderDeskFilters,
  options?: { excludeSort?: boolean },
): number {
  let count = filters.statuses.length
  // Date from/to counts as a single active filter pair.
  if (filters.dateFrom || filters.dateTo) count += 1
  if (filters.minPrice != null || filters.maxPrice != null) count += 1
  if (filters.query.trim()) count += 1
  if (!options?.excludeSort && filters.sort === 'oldest') count += 1
  return count
}

// Normalize API timestamps to yyyy-MM-dd so range compares stay calendar-day based.
function dateKey(value?: string): string | null {
  if (!value) return null
  const date = new Date(value.includes('T') ? value : `${value}T12:00:00`)
  if (!Number.isFinite(date.getTime())) return null
  return date.toISOString().slice(0, 10)
}

// Inclusive from/to compare on normalized date keys.
function inDateRange(
  value: string | undefined,
  dateFrom?: string,
  dateTo?: string,
): boolean {
  const key = dateKey(value)
  if (!key) return !dateFrom && !dateTo
  if (dateFrom && key < dateFrom) return false
  if (dateTo && key > dateTo) return false
  return true
}

// Scan loaded rows so date pickers can clamp to dates that actually exist.
export function collectDeskDateBounds(
  items: { dateCreated?: string }[],
): { min?: string; max?: string } {
  let min: string | undefined
  let max: string | undefined
  for (const item of items) {
    const key = dateKey(item.dateCreated)
    if (!key) continue
    if (!min || key < min) min = key
    if (!max || key > max) max = key
  }
  return { min, max }
}

// Build the price slider floor and ceiling from totals already in the list.
export function collectOrderPriceBounds(orders: ShopOrder[]): {
  min: number
  max: number
} {
  if (orders.length === 0) {
    return { min: ORDER_PRICE_FLOOR, max: ORDER_PRICE_CEILING }
  }
  let min = Number.POSITIVE_INFINITY
  let max = 0
  for (const order of orders) {
    const amount = Number(order.totalAmount)
    if (!Number.isFinite(amount)) continue
    min = Math.min(min, amount)
    max = Math.max(max, amount)
  }
  if (!Number.isFinite(min)) min = ORDER_PRICE_FLOOR
  const step = ORDER_PRICE_STEP
  return {
    min: Math.max(
      ORDER_PRICE_FLOOR,
      Math.floor(min / step) * step,
    ),
    max: Math.min(
      ORDER_PRICE_CEILING,
      Math.max(Math.ceil(max / step) * step, min + step),
    ),
  }
}

// Add or remove one value from a multi-select status filter array.
function toggleValue<T extends string>(values: T[], value: T): T[] {
  return values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value]
}

// Immutable update when a commission status chip is clicked.
export function toggleCommissionStatus(
  filters: CommissionDeskFilters,
  value: CommissionStatusKind,
): CommissionDeskFilters {
  return { ...filters, statuses: toggleValue(filters.statuses, value) }
}

// Immutable update when an order status chip is clicked.
export function toggleOrderStatus(
  filters: OrderDeskFilters,
  value: OrderStatusKind,
): OrderDeskFilters {
  return { ...filters, statuses: toggleValue(filters.statuses, value) }
}

// Status kinds plus date range decide which commission rows survive the sidebar.
export function matchesCommissionDeskFilters(
  item: Commission,
  filters: CommissionDeskFilters,
): boolean {
  if (
    filters.statuses.length > 0 &&
    !filters.statuses.includes(commissionStatusKind(item.status))
  ) {
    return false
  }
  if (!inDateRange(item.dateCreated, filters.dateFrom, filters.dateTo)) {
    return false
  }
  const q = filters.query.trim().toLowerCase()
  if (q) {
    const hay = [
      item.firstName,
      item.lastName,
      item.email,
      item.phone,
      item.pieceType,
      item.publicCode,
      item.description,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
    if (!hay.includes(q)) return false
  }
  return true
}

// Orders also match on total amount using list-derived price bounds when unset.
export function matchesOrderDeskFilters(
  item: ShopOrder,
  filters: OrderDeskFilters,
  priceBounds: { min: number; max: number },
): boolean {
  if (
    filters.statuses.length > 0 &&
    !filters.statuses.includes(orderStatusKind(item.status))
  ) {
    return false
  }
  if (!inDateRange(item.dateCreated, filters.dateFrom, filters.dateTo)) {
    return false
  }
  const amount = Number(item.totalAmount)
  if (!Number.isFinite(amount)) return false
  const min =
    filters.minPrice != null ? filters.minPrice : priceBounds.min
  const max =
    filters.maxPrice != null ? filters.maxPrice : priceBounds.max
  if (amount < min || amount > max) return false
  const q = filters.query.trim().toLowerCase()
  if (q) {
    const hay = [
      item.firstName,
      item.lastName,
      item.email,
      item.phone,
      item.publicCode,
      item.artworkTitle,
      String(item.totalAmount ?? ''),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
    if (!hay.includes(q)) return false
  }
  return true
}

// Copy before sort so newest/oldest never mutates the loaded source array.
export function sortDeskItems<T extends { dateCreated?: string }>(
  items: T[],
  sort: DeskSort,
): T[] {
  const newestFirst = sort !== 'oldest'
  return [...items].sort((a, b) => {
    const diff = listedTime(b.dateCreated) - listedTime(a.dateCreated)
    return newestFirst ? diff : -diff
  })
}

// Users desk merges admin and customer rows from auth-service into one sidebar list.

// Which account type chips can select on the users desk.
export type UserAccountKind = 'customer' | 'admin'

// Enabled means login works. Disabled keeps the row but blocks sign-in.
export type UserAccountStatus = 'enabled' | 'disabled'
// Email verified filter only applies to customers on the desk.
export type UserVerifiedFilter = 'verified' | 'unverified'
// Name sort is users-desk only. Commission and order desks stay newest or oldest.
export type UserDeskSort = DeskSort | 'name'

// Normalized row after admin and customer API DTOs are merged for the list UI.
export type DeskUser = {
  kind: 'customer' | 'admin'
  id: number
  firstName: string
  lastName: string
  email: string
  phone?: string | null
  enabled: boolean
  emailVerified?: boolean
  role?: 'ADMIN' | 'SUPER_ADMIN'
  dateCreated?: string
  addressLine1?: string | null
  addressLine2?: string | null
}

// Sidebar filter state for the users desk. Empty chip arrays mean show every kind.
export type UserDeskFilters = {
  kinds: UserAccountKind[]
  statuses: UserAccountStatus[]
  verified: UserVerifiedFilter[]
  query: string
  sort: UserDeskSort
}

// Account type chips shown in the users desk filter panel.
export const USER_KIND_FILTER_OPTIONS: readonly AdminListFilterOption<UserAccountKind>[] = [
  { value: 'customer', label: 'Customers' },
  { value: 'admin', label: 'Admins' },
]

// Login enabled or disabled chips for both customers and staff.
export const USER_STATUS_FILTER_OPTIONS: readonly AdminListFilterOption<UserAccountStatus>[] = [
  { value: 'enabled', label: 'Enabled' },
  { value: 'disabled', label: 'Disabled' },
]

// Customer email verification chips. Staff rows ignore this filter when matching.
export const USER_VERIFIED_FILTER_OPTIONS: readonly AdminListFilterOption<UserVerifiedFilter>[] = [
  { value: 'verified', label: 'Email verified' },
  { value: 'unverified', label: 'Email unverified' },
]

// Sort radios for the users desk, including name A to Z.
export const USER_SORT_OPTIONS: { value: UserDeskSort; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'name', label: 'Name A–Z' },
]

// Fresh users filters with newest-first sort and no chips selected.
export function emptyUserDeskFilters(): UserDeskFilters {
  return {
    kinds: [],
    statuses: [],
    verified: [],
    query: '',
    sort: 'newest',
  }
}

// True when any non-default filter is applied on the users desk.
export function userDeskFiltersActive(filters: UserDeskFilters): boolean {
  return (
    filters.kinds.length > 0 ||
    filters.statuses.length > 0 ||
    filters.verified.length > 0 ||
    Boolean(filters.query.trim()) ||
    filters.sort !== 'newest'
  )
}

// Badge count for active users filters. Sort can be excluded on mobile sheets.
export function countActiveUserDeskFilters(
  filters: UserDeskFilters,
  options?: { excludeSort?: boolean },
): number {
  let count =
    filters.kinds.length + filters.statuses.length + filters.verified.length
  if (filters.query.trim()) count += 1
  if (!options?.excludeSort && filters.sort !== 'newest') count += 1
  return count
}

// Immutable update when a customer or admin kind chip is clicked.
export function toggleUserKind(
  filters: UserDeskFilters,
  value: UserAccountKind,
): UserDeskFilters {
  return { ...filters, kinds: toggleValue(filters.kinds, value) }
}

// Immutable update when an enabled or disabled chip is clicked.
export function toggleUserStatus(
  filters: UserDeskFilters,
  value: UserAccountStatus,
): UserDeskFilters {
  return { ...filters, statuses: toggleValue(filters.statuses, value) }
}

// Immutable update when a verified or unverified chip is clicked.
export function toggleUserVerified(
  filters: UserDeskFilters,
  value: UserVerifiedFilter,
): UserDeskFilters {
  return { ...filters, verified: toggleValue(filters.verified, value) }
}

// Map the merged row kind into the filter chip value.
function userAccountKind(user: DeskUser): UserAccountKind {
  return user.kind === 'customer' ? 'customer' : 'admin'
}

// Kind, status, verified, and query decide which users survive the sidebar.
export function matchesUserDeskFilters(
  user: DeskUser,
  filters: UserDeskFilters,
): boolean {
  if (filters.kinds.length > 0 && !filters.kinds.includes(userAccountKind(user))) {
    return false
  }
  if (filters.statuses.length > 0) {
    // enabled flag from auth-service becomes the status chip value.
    const status: UserAccountStatus = user.enabled ? 'enabled' : 'disabled'
    if (!filters.statuses.includes(status)) return false
  }
  if (filters.verified.length > 0) {
    // Verified filter only applies to customers. Staff always pass this chip set.
    if (user.kind === 'customer') {
      const flag: UserVerifiedFilter = user.emailVerified ? 'verified' : 'unverified'
      if (!filters.verified.includes(flag)) return false
    }
  }
  const q = filters.query.trim().toLowerCase()
  if (q) {
    // Search haystack is name, email, and phone from the merged desk row.
    const hay = `${user.firstName} ${user.lastName} ${user.email} ${user.phone ?? ''}`.toLowerCase()
    if (!hay.includes(q)) return false
  }
  return true
}

// Name sort is local. Newest and oldest reuse the shared dateCreated sort helper.
export function sortDeskUsers(users: DeskUser[], sort: UserDeskSort): DeskUser[] {
  if (sort === 'name') {
    return [...users].sort((a, b) => {
      const an = `${a.firstName} ${a.lastName}`.trim().toLowerCase()
      const bn = `${b.firstName} ${b.lastName}`.trim().toLowerCase()
      // Tie-break on email so equal names stay stable in the list.
      return an.localeCompare(bn) || a.email.localeCompare(b.email)
    })
  }
  return sortDeskItems(users, sort)
}

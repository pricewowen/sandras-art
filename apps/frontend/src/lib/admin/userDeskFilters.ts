// Filter, sort, and match helpers for the admin users desk sidebar.
// Users desk merges admin and customer rows from auth-service into one sidebar list.
// Matching stays client-side after the list fetch. No second gateway hop here.
import { sortDeskItems, toggleValue, type AdminListFilterOption, type DeskSort } from './deskFiltersShared'
import { matchesDeskQuery, userDeskSearchParts } from '@/lib/search/deskSearchText'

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
  // false means auth-service will reject sign-in for this account.
  enabled: boolean
  // Present on customers. Staff rows leave this undefined.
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
  // Any sort other than newest counts as one active sort filter.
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
  // Admin and SUPER_ADMIN both map to the admin chip.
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
  // Free-text query uses the joined haystack from deskSearchText.
  if (!matchesDeskQuery(filters.query, userDeskSearchParts(user))) {
    return false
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
  // newest and oldest share listedTime-based ordering with other desks.
  return sortDeskItems(users, sort)
}

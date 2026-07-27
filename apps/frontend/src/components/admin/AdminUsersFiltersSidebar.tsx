'use client'

// Sidebar filters for the Users desk (account kind, status, verified, search, sort).
import {
  USER_KIND_FILTER_OPTIONS,
  USER_SORT_OPTIONS,
  USER_STATUS_FILTER_OPTIONS,
  USER_VERIFIED_FILTER_OPTIONS,
  countActiveUserDeskFilters,
  toggleUserKind,
  toggleUserStatus,
  toggleUserVerified,
  type UserAccountKind,
  type UserDeskFilters,
  type UserDeskSort,
} from '@/lib/adminDeskFilters'
import { Input } from '@/components/ui/Input'

type AdminUsersFiltersSidebarProps = {
  filters: UserDeskFilters
  resultCount: number
  // When false, hide staff kind chips (regular admins see customers only).
  showStaffKinds: boolean
  previewCount?: (draft: UserDeskFilters) => number
  onChange: (next: UserDeskFilters) => void
  onClear: () => void
}

export default function AdminUsersFiltersSidebar({
  filters,
  resultCount,
  showStaffKinds,
  onChange,
  onClear,
}: AdminUsersFiltersSidebarProps) {
  const kindOptions = showStaffKinds
    ? USER_KIND_FILTER_OPTIONS
    : USER_KIND_FILTER_OPTIONS.filter((o) => o.value === 'customer')

  const activeCount = countActiveUserDeskFilters(filters)

  return (
    <aside className="browse-sidebar" aria-label="User filters">
      <div className="browse-sidebar__panel">
        <div className="browse-sidebar__header">
          <h2 className="browse-sidebar__title">Filters</h2>
          <p className="browse-sidebar__count">
            {resultCount} {resultCount === 1 ? 'account' : 'accounts'}
            {activeCount > 0 ? ` · ${activeCount} active` : ''}
          </p>
        </div>

        <div className="browse-sidebar__section">
          <Input
            label="User Search"
            name="userQuery"
            id="users-query-filter"
            value={filters.query}
            placeholder="Name, email, or phone"
            onChange={(e) => onChange({ ...filters, query: e.target.value })}
          />
        </div>

        <div className="browse-sidebar__sort">
          <label className="browse-sidebar__heading" htmlFor="users-sort">
            Sort
          </label>
          <select
            id="users-sort"
            className="browse-sidebar__select"
            value={filters.sort}
            onChange={(e) =>
              onChange({ ...filters, sort: e.target.value as UserDeskSort })
            }
          >
            {USER_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <section className="browse-sidebar__section" aria-labelledby="users-filter-kind">
          <h3 id="users-filter-kind" className="browse-sidebar__heading">
            Account type
          </h3>
          <ul className="browse-sidebar__options">
            {kindOptions.map((option) => (
              <li key={option.value}>
                <label className="browse-sidebar__option">
                  <input
                    type="checkbox"
                    checked={filters.kinds.includes(option.value)}
                    onChange={() =>
                      onChange(toggleUserKind(filters, option.value as UserAccountKind))
                    }
                  />
                  <span>{option.label}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>

        <section className="browse-sidebar__section" aria-labelledby="users-filter-status">
          <h3 id="users-filter-status" className="browse-sidebar__heading">
            Status
          </h3>
          <ul className="browse-sidebar__options">
            {USER_STATUS_FILTER_OPTIONS.map((option) => (
              <li key={option.value}>
                <label className="browse-sidebar__option">
                  <input
                    type="checkbox"
                    checked={filters.statuses.includes(option.value)}
                    onChange={() => onChange(toggleUserStatus(filters, option.value))}
                  />
                  <span>{option.label}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>

        <section className="browse-sidebar__section" aria-labelledby="users-filter-verified">
          <h3 id="users-filter-verified" className="browse-sidebar__heading">
            Customer email
          </h3>
          <ul className="browse-sidebar__options">
            {USER_VERIFIED_FILTER_OPTIONS.map((option) => (
              <li key={option.value}>
                <label className="browse-sidebar__option">
                  <input
                    type="checkbox"
                    checked={filters.verified.includes(option.value)}
                    onChange={() => onChange(toggleUserVerified(filters, option.value))}
                  />
                  <span>{option.label}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>

        <div className="browse-sidebar__footer">
          <button type="button" className="browse-sidebar__clear" onClick={onClear}>
            Clear filters
          </button>
        </div>
      </div>
    </aside>
  )
}

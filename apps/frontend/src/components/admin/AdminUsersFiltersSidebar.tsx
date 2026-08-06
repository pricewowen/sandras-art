// Sidebar filters for the Users desk (account kind, status, verified, search, sort).
// Matching is client-side only. Parent already loaded the full users list through the BFF session.
// This sidebar only commits drafts via onChange. It never re-fetches auth-service rows.
// showStaffKinds false hides Admin and Super admin chips when the viewer is a regular admin.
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
} from '@/lib/admin'
import { Input } from '@/components/ui/Input'
import { Placeholders } from '@/lib/copy/placeholders'

type AdminUsersFiltersSidebarProps = {
  filters: UserDeskFilters
  // Count of rows after the parent applies filters in memory.
  resultCount: number
  // When false, hide staff kind chips (regular admins see customers only).
  showStaffKinds: boolean
  // Reserved for a future mobile sheet preview. Desktop commits immediately.
  previewCount?: (draft: UserDeskFilters) => number
  // Parent Users desk page owns filter state and re-filters the loaded list client-side.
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
  // Regular admins only see customer kind. Super admin sees all kind chips.
  const kindOptions = showStaffKinds
    ? USER_KIND_FILTER_OPTIONS
    : USER_KIND_FILTER_OPTIONS.filter((o) => o.value === 'customer')

  // Active count excludes empty defaults so the header can show how many constraints apply.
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

        {/* Free-text query matches name, email, or phone in the parent filter helper. */}
        <div className="browse-sidebar__section">
          <Input
            label="User Search"
            name="userQuery"
            id="users-query-filter"
            value={filters.query}
            placeholder={Placeholders.search}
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

        {/* Account type chips. Toggle helpers keep multi-select arrays consistent. */}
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

        {/* Enabled vs disabled maps to the user.enabled flag from auth-service. */}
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

        {/* Verified filter applies to customers only in the parent match helper. */}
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

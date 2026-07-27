'use client'

// Users desk list. Customers for all admins. Staff rows for SUPER_ADMIN only.
// Data hop: JWT then getAdminCustomers (and getAdminUsers when SUPER) then desk filters.
// Soft-fail: staff list catch still returns customers so a SUPER-only failure does not blank the desk.
import Link from 'next/link'
import { useCallback } from 'react'

import AdminDeskListPage from '@/components/admin/AdminDeskListPage'
import AdminRowOpenArrow from '@/components/admin/AdminRowOpenArrow'
import { AdminStatusBadge } from '@/components/admin/AdminStatusBadge'
import AdminUsersFiltersSidebar from '@/components/admin/AdminUsersFiltersSidebar'
import { Button } from '@/components/ui/Button'
import {
  emptyUserDeskFilters,
  matchesUserDeskFilters,
  sortDeskUsers,
  userDeskFiltersActive,
  type DeskUser,
  type UserDeskFilters,
} from '@/lib/adminDeskFilters'
import { getAdminCustomers, getAdminUsers } from '@/lib/api'
import { getUserRole, isSuperAdminRole } from '@/lib/auth'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import type { Admin, AdminCustomer } from '@/types'

// Map auth-service admin DTO into the shared desk row shape.
function adminToDeskUser(admin: Admin): DeskUser {
  return {
    kind: 'admin',
    id: admin.id,
    firstName: admin.firstName,
    lastName: admin.lastName,
    email: admin.email,
    phone: admin.phone,
    enabled: admin.enabled,
    role: admin.role,
    dateCreated: admin.createdAt,
  }
}

// Map auth-service customer DTO into the shared desk row shape.
function customerToDeskUser(customer: AdminCustomer): DeskUser {
  return {
    kind: 'customer',
    id: customer.id,
    firstName: customer.firstName,
    lastName: customer.lastName,
    email: customer.email,
    phone: customer.phone,
    enabled: customer.enabled,
    emailVerified: customer.emailVerified,
    dateCreated: customer.createdAt,
    addressLine1: customer.addressLine1,
    addressLine2: customer.addressLine2,
  }
}

// Kind badge tells the row apart before the enabled status pip.
function UserKindBadge({ user }: { user: DeskUser }) {
  const label = user.kind === 'customer' ? 'Customer' : 'Admin'
  return <span className="admin-role-badge">{label}</span>
}

export default function AdminUsersPage() {
  // SUPER_ADMIN JWT unlocks staff rows, Add admin, and staff kind filters.
  const canManageStaff = isSuperAdminRole(getUserRole())

  // Tokened load builds the combined desk list. Customers always. Staff when SUPER.
  const load = useCallback(
    async (token: string) => {
      // Customer list goes through gateway to auth-service with the admin JWT.
      const customersRes = await getAdminCustomers(token)
      const customers = (customersRes.data ?? []).map(customerToDeskUser)
      // Regular ADMIN stops here. Staff endpoints are SUPER_ADMIN-only.
      if (!canManageStaff) return customers
      try {
        // Staff list also goes through gateway. Requires SUPER_ADMIN JWT.
        const adminsRes = await getAdminUsers(token)
        // Backend omits SUPER_ADMIN rows. Keep a client filter as a safety net.
        const admins = (adminsRes.data ?? [])
          .filter((admin) => admin.role !== 'SUPER_ADMIN')
          .map(adminToDeskUser)
        // Staff rows then customer rows become one desk list for filters.
        return [...admins, ...customers]
      } catch {
        // Soft-fail: staff list is SUPER_ADMIN-only. Still show customers if that call fails.
        return customers
      }
    },
    [canManageStaff],
  )

  // Sidebar filters match in memory then sort before the shared page renders rows.
  const filterAndSort = useCallback((items: DeskUser[], filters: UserDeskFilters) => {
    const matched = items.filter((item) => matchesUserDeskFilters(item, filters))
    return sortDeskUsers(matched, filters.sort)
  }, [])

  return (
    <AdminDeskListPage
      title="Users"
      lede={
        canManageStaff
          ? 'Customers and admins. Open a row to edit details.'
          : 'Customer accounts. Open a row to edit details.'
      }
      emptyMessage="No accounts yet."
      noMatchMessage="No accounts match these filters."
      loadErrorMessage="Users did not load. Try again."
      headerActions={
        // Add admin only for SUPER_ADMIN. Route is also wrapped by AdminUsersStaffGate.
        canManageStaff ? (
          <Button href="/admin/users/new" variant="primary" size="compact">
            Add admin
          </Button>
        ) : undefined
      }
      resultNounPlural="accounts"
      getSearchQuery={(f) => f.query}
      load={load}
      emptyFilters={emptyUserDeskFilters}
      filtersActive={userDeskFiltersActive}
      filterAndSort={filterAndSort}
      renderFilters={({ filters, resultCount, onChange, onClear, items }) => (
        <AdminUsersFiltersSidebar
          filters={filters}
          resultCount={resultCount}
          // Staff kind chips only when SUPER_ADMIN can see admin rows.
          showStaffKinds={canManageStaff}
          previewCount={(draft) => filterAndSort(items, draft).length}
          onChange={onChange}
          onClear={onClear}
        />
      )}
      renderRow={(user) => {
        const name = `${user.firstName} ${user.lastName}`.trim() || user.email
        // Customer and admin edit routes are separate. Staff edit is SUPER_ADMIN-gated.
        const href =
          user.kind === 'customer'
            ? `/admin/users/customer/${user.id}`
            : `/admin/users/admin/${user.id}`
        // Email, phone, verified flag, and created day join the secondary line.
        const detail = [
          user.email,
          user.phone?.trim(),
          user.kind === 'customer'
            ? user.emailVerified
              ? 'Verified'
              : 'Unverified'
            : null,
          formatRelativeDay(user.dateCreated),
        ]
          .filter(Boolean)
          .join(' · ')

        return (
          <li key={`${user.kind}-${user.id}`}>
            <Link
              href={href}
              className="admin-desk-row admin-desk-row--plain"
              aria-label={`Edit ${name}`}
            >
              <div className="admin-desk-row__meta">
                <div className="admin-desk-row__primary">
                  <p className="admin-desk-row__title font-display">{name}</p>
                  <p className="admin-desk-row__detail">{detail}</p>
                </div>
              </div>
              <div className="admin-desk-row__actions">
                <UserKindBadge user={user} />
                <AdminStatusBadge
                  label={user.enabled ? 'Enabled' : 'Disabled'}
                  pip={user.enabled ? 'complete' : 'cancelled'}
                />
                <AdminRowOpenArrow />
              </div>
            </Link>
          </li>
        )
      }}
    />
  )
}

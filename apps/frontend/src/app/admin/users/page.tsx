'use client'

// Users desk list. Customers for all admins. Staff rows for SUPER_ADMIN only.
// Data hop: HttpOnly JWT then getAdminCustomers (and getAdminUsers when SUPER) via /api/v1 BFF.
// Soft-fail: staff list catch still returns customers so a SUPER-only failure does not blank the desk.
// AdminDeskListPage defaults clearSessionOnUnauthorized true so a customer-list 401 wipes the JWT.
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
} from '@/lib/admin'
import { useAuth } from '@/hooks/useAuth'
import { getAdminCustomers, getAdminUsers } from '@/lib/api'
import { isSuperAdminRole } from '@/lib/auth'
import { formatRelativeDay } from '@/lib/format'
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
  const { role } = useAuth()
  // Client hint only. Middleware already blocked non-SUPER on staff create and edit routes.
  const canManageStaff = isSuperAdminRole(role)

  const load = useCallback(
    async () => {
      // Customer list is required for every admin. Throws bubble to AdminDeskListPage on hard fail.
      const customersRes = await getAdminCustomers()
      const customers = (customersRes.data ?? []).map(customerToDeskUser)
      if (!canManageStaff) return customers
      try {
        const adminsRes = await getAdminUsers()
        // Backend omits SUPER_ADMIN rows. Keep a client filter as a safety net.
        const admins = (adminsRes.data ?? [])
          .filter((admin) => admin.role !== 'SUPER_ADMIN')
          .map(adminToDeskUser)
        // Staff rows then customer rows become one desk list for filters.
        return [...admins, ...customers]
      } catch {
        // Soft-fail: staff list is SUPER_ADMIN-only. Still show customers if that call fails.
        // Does not clearSession. Customer rows remain so the desk is not blank.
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
        // Middleware also gates /admin/users/new. Desk ADMIN sees a grayed control.
        canManageStaff ? (
          <Button href="/admin/users/new" variant="primary" size="compact">
            Add admin
          </Button>
        ) : (
          <Button
            type="button"
            variant="primary"
            size="compact"
            disabled
            aria-disabled="true"
            title="Only a super admin can add admins."
          >
            Add admin
          </Button>
        )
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
        // Customer detail is view + status. Staff edit stays SUPER_ADMIN-gated.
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

        const actionLabel = `View ${name}`

        return (
          <li key={`${user.kind}-${user.id}`}>
            <Link
              href={href}
              className="admin-desk-row admin-desk-row--plain"
              aria-label={actionLabel}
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

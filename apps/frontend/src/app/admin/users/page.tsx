'use client'

// Users desk: customers for all admins; staff rows for SUPER_ADMIN only.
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

function UserKindBadge({ user }: { user: DeskUser }) {
  const label = user.kind === 'customer' ? 'Customer' : 'Admin'
  return <span className="admin-role-badge">{label}</span>
}

export default function AdminUsersPage() {
  const canManageStaff = isSuperAdminRole(getUserRole())

  const load = useCallback(
    async (token: string) => {
      const customersRes = await getAdminCustomers(token)
      const customers = (customersRes.data ?? []).map(customerToDeskUser)
      if (!canManageStaff) return customers
      try {
        const adminsRes = await getAdminUsers(token)
        // Backend omits SUPER_ADMIN rows. Keep a client filter as a safety net.
        const admins = (adminsRes.data ?? [])
          .filter((admin) => admin.role !== 'SUPER_ADMIN')
          .map(adminToDeskUser)
        return [...admins, ...customers]
      } catch {
        // Staff list is SUPER_ADMIN-only; still show customers if that call fails.
        return customers
      }
    },
    [canManageStaff],
  )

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
        canManageStaff ? (
          <Button href="/admin/users/new" variant="primary" size="compact">
            Add admin
          </Button>
        ) : undefined
      }
      resultNounPlural="accounts"
      search={{
        id: 'users-query',
        label: 'User Search',
        placeholder: 'Name, email, or phone',
        value: (f) => f.query,
        onChange: (f, query) => ({ ...f, query }),
      }}
      load={load}
      emptyFilters={emptyUserDeskFilters}
      filtersActive={userDeskFiltersActive}
      filterAndSort={filterAndSort}
      renderFilters={({ filters, resultCount, onChange, onClear, items }) => (
        <AdminUsersFiltersSidebar
          filters={filters}
          resultCount={resultCount}
          showStaffKinds={canManageStaff}
          previewCount={(draft) => filterAndSort(items, draft).length}
          onChange={onChange}
          onClear={onClear}
        />
      )}
      renderRow={(user) => {
        const name = `${user.firstName} ${user.lastName}`.trim() || user.email
        const href =
          user.kind === 'customer'
            ? `/admin/users/customer/${user.id}`
            : `/admin/users/admin/${user.id}`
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

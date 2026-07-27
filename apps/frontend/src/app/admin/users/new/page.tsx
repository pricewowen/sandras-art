'use client'

import Link from 'next/link'

import AdminStaffForm from '@/components/admin/AdminStaffForm'
import AdminUsersStaffGate from '@/app/admin/users/AdminUsersStaffGate'

export default function NewAdminUserPage() {
  return (
    <AdminUsersStaffGate>
      <div className="artwork-editor-page">
        <header className="page-intro">
          <p className="subheading">Studio desk</p>
          <h1 className="page-intro__title font-display">Add admin</h1>
          <p className="page-intro__lede">
            Create a desk account for studio staff.
          </p>
        </header>

        <AdminStaffForm mode="create" cancelHref="/admin/users" />

        <Link href="/admin/users" className="admin-resource__back">
          Back to users
        </Link>
      </div>
    </AdminUsersStaffGate>
  )
}

'use client'

// Create staff account page. SUPER_ADMIN gate then AdminStaffForm create mode.
// Data hop: AdminUsersStaffGate then form submit then auth-service create admin with JWT.
import Link from 'next/link'

import AdminStaffForm from '@/components/admin/AdminStaffForm'
import AdminUsersStaffGate from '@/app/admin/users/AdminUsersStaffGate'

export default function NewAdminUserPage() {
  return (
    // SUPER_ADMIN-only. Regular ADMIN JWT is redirected before the form mounts.
    <AdminUsersStaffGate>
      <div className="artwork-editor-page">
        <header className="page-intro">
          <p className="subheading">Studio desk</p>
          <h1 className="page-intro__title font-display">Add admin</h1>
          <p className="page-intro__lede">
            Create a desk account for studio staff.
          </p>
        </header>

        {/* Create mode posts a new ADMIN user through the gateway with SUPER_ADMIN JWT. */}
        <AdminStaffForm mode="create" cancelHref="/admin/users" />

        <Link href="/admin/users" className="admin-resource__back">
          Back to users
        </Link>
      </div>
    </AdminUsersStaffGate>
  )
}

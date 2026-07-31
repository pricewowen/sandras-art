'use client'

// Create staff account. SUPER_ADMIN enforced by middleware on /admin/users/new before this page renders.
// AuthGate in /admin/layout.tsx only requires any staff JWT. Middleware is the SUPER_ADMIN gate here.
// Data hop: AdminStaffForm then POST through /api/v1 BFF then auth-service creates the desk row.
// No load fetch here. Create mode starts with empty form fields.
import Link from 'next/link'

import AdminStaffForm from '@/components/admin/AdminStaffForm'

export default function NewAdminUserPage() {
  return (
    <div className="artwork-editor-page">
      <header className="page-intro">
        <p className="subheading">Studio desk</p>
        <h1 className="page-intro__title font-display">Add admin</h1>
        <p className="page-intro__lede">
          Create a desk account for studio staff.
        </p>
      </header>

      {/* create mode posts new staff credentials via BFF. cancelHref returns to the users desk list. */}
      <AdminStaffForm mode="create" cancelHref="/admin/users" />

      <Link href="/admin/users" className="admin-resource__back">
        Back to users
      </Link>
    </div>
  )
}

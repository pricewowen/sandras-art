'use client'

// Edit staff account. SUPER_ADMIN gate then getAdminUser then AdminStaffForm edit mode.
// Data hop: AdminUsersStaffGate then JWT getAdminUser then form save through auth-service.
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import AdminUsersStaffGate from '@/app/admin/users/AdminUsersStaffGate'
import AdminStaffForm from '@/components/admin/AdminStaffForm'
import { getAdminUser } from '@/lib/api'
import { getJwtToken } from '@/lib/auth'
import { handleUnauthorizedError } from '@/lib/authApiError'
import type { Admin } from '@/types'

export default function EditAdminUserPage() {
  // SUPER_ADMIN-only shell. Regular ADMIN never mounts EditAdminUserBody.
  return (
    <AdminUsersStaffGate>
      <EditAdminUserBody />
    </AdminUsersStaffGate>
  )
}

function EditAdminUserBody() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  // Route id becomes the auth-service admin id for the detail GET.
  const id = Number(params.id)
  // undefined = loading. null = missing or failed. Admin = ready for the form.
  const [admin, setAdmin] = useState<Admin | null | undefined>(undefined)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let cancelled = false
    setAdmin(undefined)
    setLoadError('')

    const token = getJwtToken()
    // Missing token or bad id cannot call the gateway. Show the empty state.
    if (!token || !Number.isFinite(id)) {
      setAdmin(null)
      setLoadError('This admin did not load. Try again.')
      return
    }

    // Detail GET requires SUPER_ADMIN JWT through gateway to auth-service.
    getAdminUser(token, id)
      .then((res) => {
        if (!cancelled) setAdmin(res.data)
      })
      .catch((err) => {
        if (cancelled) return
        // Expired or forbidden JWT clears the session then goes to unauthorized.
        if (
          handleUnauthorizedError(err, {
            clearSession: true,
            onCleared: () => router.replace('/unauthorized'),
          })
        ) {
          return
        }
        // Soft empty state for other failures. Form stays unmounted.
        setAdmin(null)
        setLoadError('This admin did not load. Try again.')
      })

    // Ignore stale responses when the route id changes before fetch completes.
    return () => {
      cancelled = true
    }
  }, [id, router])

  // Loading placeholder while the staff GET is in flight.
  if (admin === undefined) {
    return (
      <div className="artwork-editor-page">
        <header className="page-intro">
          <p className="subheading">Studio desk</p>
          <h1 className="page-intro__title font-display">Edit admin</h1>
          <p className="page-intro__lede">Loading…</p>
        </header>
        <Link href="/admin/users" className="admin-resource__back">
          Back to users
        </Link>
      </div>
    )
  }

  // Missing staff row or load failure. No form mount.
  if (!admin) {
    return (
      <div className="artwork-editor-page">
        <header className="page-intro">
          <p className="subheading">Studio desk</p>
          <h1 className="page-intro__title font-display">Edit admin</h1>
          <p className="page-intro__lede">{loadError || 'Admin not found.'}</p>
        </header>
        <Link href="/admin/users" className="admin-resource__back">
          Back to users
        </Link>
      </div>
    )
  }

  const name = `${admin.firstName} ${admin.lastName}`.trim() || admin.email

  return (
    <div className="artwork-editor-page">
      <header className="page-intro">
        <p className="subheading">Studio desk</p>
        <h1 className="page-intro__title font-display">Edit admin</h1>
        <p className="page-intro__lede">Update details for {name}.</p>
      </header>

      {/* Edit mode PATCH goes through gateway with SUPER_ADMIN JWT. */}
      <AdminStaffForm
        key={admin.id}
        mode="edit"
        initialAdmin={admin}
        adminId={admin.id}
        cancelHref="/admin/users"
      />

      <Link href="/admin/users" className="admin-resource__back">
        Back to users
      </Link>
    </div>
  )
}

'use client'

// Staff account detail. SUPER_ADMIN enforced by middleware on /admin/users/admin/[id] before this page renders.
// Profile fields are read-only. Staff edit their own details in Account settings.
// Data hop: HttpOnly JWT cookie via /api/v1 BFF then getAdminUser then status PATCH.
// clearSession true on 401. Soft empty state for other load failures without wiping the cookie.
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import AdminStaffDetailForm from '@/components/admin/AdminStaffDetailForm'
import { AdminFormPageSkeleton } from '@/components/admin/AdminDeskSkeletons'
import { getAdminUser } from '@/lib/api'
import { handleUnauthorizedError } from '@/lib/auth'
import type { Admin } from '@/types'

export default function AdminUserDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const id = Number(params.id)
  // undefined = loading. null = missing or failed. Admin = ready for the view.
  const [admin, setAdmin] = useState<Admin | null | undefined>(undefined)
  const [loadError, setLoadError] = useState('')

  // Detail GET goes through BFF with SUPER_ADMIN JWT. Middleware already blocked other roles.
  useEffect(() => {
    let cancelled = false
    setAdmin(undefined)
    setLoadError('')

    if (!Number.isFinite(id)) {
      setAdmin(null)
      setLoadError('This admin did not load. Try again.')
      return
    }

    getAdminUser(id)
      .then((res) => {
        if (!cancelled) setAdmin(res.data)
      })
      .catch((err) => {
        if (cancelled) return
        // Expired or forbidden JWT clears the session then goes to /unauthorized.
        if (
          handleUnauthorizedError(err, {
            clearSession: true,
            onCleared: () => router.replace('/unauthorized'),
          })
        ) {
          return
        }
        // Soft empty state for other failures. Detail stays unmounted.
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
          <h1 className="page-intro__title font-display">Admin</h1>
        </header>
        <AdminFormPageSkeleton />
        <Link href="/admin/users" className="admin-resource__back">
          Back to users
        </Link>
      </div>
    )
  }

  // Missing admin or load failure. No detail mount.
  if (!admin) {
    return (
      <div className="artwork-editor-page">
        <header className="page-intro">
          <p className="subheading">Studio desk</p>
          <h1 className="page-intro__title font-display">Admin</h1>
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
        <h1 className="page-intro__title font-display">Admin</h1>
        <p className="page-intro__lede">View details for {name}.</p>
      </header>

      {/* Status PATCH goes through BFF with the same SUPER_ADMIN JWT used to load. */}
      <AdminStaffDetailForm
        key={admin.id}
        admin={admin}
        cancelHref="/admin/users"
      />

      <Link href="/admin/users" className="admin-resource__back">
        Back to users
      </Link>
    </div>
  )
}

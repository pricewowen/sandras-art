'use client'

// Edit staff account. SUPER_ADMIN enforced by middleware on /admin/users/admin/[id] before this page renders.
// Data hop: getJwtToken then getAdminUser then AdminStaffForm save through gateway to auth-service.
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import AdminStaffForm from '@/components/admin/AdminStaffForm'
import { getAdminUser } from '@/lib/api'
import { getJwtToken } from '@/lib/auth'
import { handleUnauthorizedError } from '@/lib/authApiError'
import type { Admin } from '@/types'

export default function EditAdminUserPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const id = Number(params.id)
  // undefined = loading. null = missing or failed. Admin = ready for AdminStaffForm.
  const [admin, setAdmin] = useState<Admin | null | undefined>(undefined)
  const [loadError, setLoadError] = useState('')

  // Detail GET goes through gateway with SUPER_ADMIN JWT. Middleware already blocked other roles.
  useEffect(() => {
    let cancelled = false
    setAdmin(undefined)
    setLoadError('')

    const token = getJwtToken()
    if (!token || !Number.isFinite(id)) {
      setAdmin(null)
      setLoadError('This admin did not load. Try again.')
      return
    }

    getAdminUser(token, id)
      .then((res) => {
        if (!cancelled) setAdmin(res.data)
      })
      .catch((err) => {
        if (cancelled) return
        if (
          handleUnauthorizedError(err, {
            clearSession: true,
            onCleared: () => router.replace('/unauthorized'),
          })
        ) {
          return
        }
        setAdmin(null)
        setLoadError('This admin did not load. Try again.')
      })

    return () => {
      cancelled = true
    }
  }, [id, router])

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

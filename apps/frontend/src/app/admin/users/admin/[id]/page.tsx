'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'

import AdminUsersStaffGate from '@/app/admin/users/AdminUsersStaffGate'
import AdminStaffForm from '@/components/admin/AdminStaffForm'
import { getAdminUser } from '@/lib/api'
import { getJwtToken } from '@/lib/auth'
import type { Admin } from '@/types'

export default function EditAdminUserPage() {
  return (
    <AdminUsersStaffGate>
      <EditAdminUserBody />
    </AdminUsersStaffGate>
  )
}

function EditAdminUserBody() {
  const params = useParams<{ id: string }>()
  const id = Number(params.id)
  const [admin, setAdmin] = useState<Admin | null | undefined>(undefined)
  const [loadError, setLoadError] = useState('')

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
      .catch(() => {
        if (!cancelled) {
          setAdmin(null)
          setLoadError('This admin did not load. Try again.')
        }
      })

    return () => {
      cancelled = true
    }
  }, [id])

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

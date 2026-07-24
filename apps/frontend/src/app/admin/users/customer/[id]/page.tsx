'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'

import AdminCustomerForm from '@/components/admin/AdminCustomerForm'
import { getAdminCustomer } from '@/lib/api'
import { getJwtToken } from '@/lib/auth'
import type { AdminCustomer } from '@/types'

export default function EditCustomerUserPage() {
  const params = useParams<{ id: string }>()
  const id = Number(params.id)
  const [customer, setCustomer] = useState<AdminCustomer | null | undefined>(
    undefined,
  )
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let cancelled = false
    setCustomer(undefined)
    setLoadError('')

    const token = getJwtToken()
    if (!token || !Number.isFinite(id)) {
      setCustomer(null)
      setLoadError('This customer did not load. Try again.')
      return
    }

    getAdminCustomer(token, id)
      .then((res) => {
        if (!cancelled) setCustomer(res.data)
      })
      .catch(() => {
        if (!cancelled) {
          setCustomer(null)
          setLoadError('This customer did not load. Try again.')
        }
      })

    return () => {
      cancelled = true
    }
  }, [id])

  if (customer === undefined) {
    return (
      <div className="artwork-editor-page">
        <header className="page-intro">
          <p className="subheading">Studio desk</p>
          <h1 className="page-intro__title font-display">Edit customer</h1>
          <p className="page-intro__lede">Loading…</p>
        </header>
        <Link href="/admin/users" className="admin-resource__back">
          Back to users
        </Link>
      </div>
    )
  }

  if (!customer) {
    return (
      <div className="artwork-editor-page">
        <header className="page-intro">
          <p className="subheading">Studio desk</p>
          <h1 className="page-intro__title font-display">Edit customer</h1>
          <p className="page-intro__lede">{loadError || 'Customer not found.'}</p>
        </header>
        <Link href="/admin/users" className="admin-resource__back">
          Back to users
        </Link>
      </div>
    )
  }

  const name =
    `${customer.firstName} ${customer.lastName}`.trim() || customer.email

  return (
    <div className="artwork-editor-page">
      <header className="page-intro">
        <p className="subheading">Studio desk</p>
        <h1 className="page-intro__title font-display">Edit customer</h1>
        <p className="page-intro__lede">Update details for {name}.</p>
      </header>

      <AdminCustomerForm
        key={customer.id}
        customer={customer}
        cancelHref="/admin/users"
      />

      <Link href="/admin/users" className="admin-resource__back">
        Back to users
      </Link>
    </div>
  )
}

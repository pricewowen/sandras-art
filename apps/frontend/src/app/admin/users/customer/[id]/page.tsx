'use client'

// Edit customer account. Any admin JWT can load and update customer details.
// Data hop: getJwtToken then getAdminCustomer then AdminCustomerForm save through gateway.
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import AdminCustomerForm from '@/components/admin/AdminCustomerForm'
import { getAdminCustomer } from '@/lib/api'
import { getJwtToken } from '@/lib/auth'
import { handleUnauthorizedError } from '@/lib/authApiError'
import type { AdminCustomer } from '@/types'

export default function EditCustomerUserPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  // Route id becomes the auth-service customer id for the detail GET.
  const id = Number(params.id)
  // undefined = loading. null = missing or failed. AdminCustomer = ready for the form.
  const [customer, setCustomer] = useState<AdminCustomer | null | undefined>(
    undefined,
  )
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let cancelled = false
    setCustomer(undefined)
    setLoadError('')

    const token = getJwtToken()
    // Missing token or bad id cannot call the gateway. Show the empty state.
    if (!token || !Number.isFinite(id)) {
      setCustomer(null)
      setLoadError('This customer did not load. Try again.')
      return
    }

    // Detail GET goes through gateway to auth-service with the admin JWT.
    getAdminCustomer(token, id)
      .then((res) => {
        if (!cancelled) setCustomer(res.data)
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
        setCustomer(null)
        setLoadError('This customer did not load. Try again.')
      })

    // Ignore stale responses when the route id changes before fetch completes.
    return () => {
      cancelled = true
    }
  }, [id, router])

  // Loading placeholder while the customer GET is in flight.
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

  // Missing customer or load failure. No form mount.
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

      {/* Form PATCH goes through gateway with the same admin JWT used to load. */}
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

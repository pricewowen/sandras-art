'use client'

// Customer account detail. Any admin JWT can load and toggle enabled status.
// Profile fields are read-only. Customers edit their own details in Account settings.
// Data hop: HttpOnly JWT cookie via /api/v1 BFF then getAdminCustomer then status PATCH.
// clearSession true on 401. Soft empty state for other load failures without wiping the cookie.
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import AdminCustomerForm from '@/components/admin/AdminCustomerForm'
import { AdminFormPageSkeleton } from '@/components/admin/AdminDeskSkeletons'
import { getAdminCustomer } from '@/lib/api'
import { handleUnauthorizedError } from '@/lib/auth'
import type { AdminCustomer } from '@/types'

export default function CustomerUserDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  // Route id becomes the auth-service customer id for the detail GET.
  const id = Number(params.id)
  // undefined = loading. null = missing or failed. AdminCustomer = ready for the view.
  const [customer, setCustomer] = useState<AdminCustomer | null | undefined>(
    undefined,
  )
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let cancelled = false
    setCustomer(undefined)
    setLoadError('')

    if (!Number.isFinite(id)) {
      setCustomer(null)
      setLoadError('This customer did not load. Try again.')
      return
    }

    getAdminCustomer(id)
      .then((res) => {
        if (!cancelled) setCustomer(res.data)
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
          <h1 className="page-intro__title font-display">Customer</h1>
        </header>
        <AdminFormPageSkeleton />
        <Link href="/admin/users" className="admin-resource__back">
          Back to users
        </Link>
      </div>
    )
  }

  // Missing customer or load failure. No detail mount.
  if (!customer) {
    return (
      <div className="artwork-editor-page">
        <header className="page-intro">
          <p className="subheading">Studio desk</p>
          <h1 className="page-intro__title font-display">Customer</h1>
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
        <h1 className="page-intro__title font-display">Customer</h1>
        <p className="page-intro__lede">View details for {name}.</p>
      </header>

      {/* Status PATCH goes through BFF with the same admin JWT used to load. */}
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

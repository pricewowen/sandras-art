'use client'

// Route gate for customer account pages. Only CUSTOMER role may stay on this tree.
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'

import { getJwtToken, getUserRole, isAdminRole } from '@/lib/auth'

// Same status shape as other gates so pages can share loading and redirect UX.
type CustomerAuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'forbidden'

// Requires customer jwt. Guests go to sign-in. Admins go to admin commissions.
export function useRequireCustomer(): CustomerAuthStatus {
  const router = useRouter()
  const [status, setStatus] = useState<CustomerAuthStatus>('loading')

  // Validate jwt and keep customers here while admins and guests leave.
  const refresh = useCallback(() => {
    const token = getJwtToken()

    // Missing jwt means guest. Redirect to sign-in before showing account UI.
    if (!token) {
      setStatus('unauthenticated')
      router.replace('/sign-in')
      return
    }

    const role = getUserRole(token)
    // Admin and super-admin belong on the desk, not the customer account area.
    if (isAdminRole(role)) {
      setStatus('forbidden')
      router.replace('/admin/commissions')
      return
    }

    // Reject any non-customer role even when a token is present.
    if (role !== 'CUSTOMER') {
      setStatus('unauthenticated')
      router.replace('/sign-in')
      return
    }

    // Customer jwt confirmed. Safe to render account routes.
    setStatus('authenticated')
  }, [router])

  useEffect(() => {
    refresh()
    window.addEventListener('auth-change', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      window.removeEventListener('auth-change', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [refresh])

  return status
}

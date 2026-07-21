'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'

import { getJwtToken, getUserRole, isAdminRole } from '@/lib/auth'

type CustomerAuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'forbidden'

/** Requires customer JWT. Guests go to /sign-in. Admins go to /admin/commissions. */
export function useRequireCustomer(): CustomerAuthStatus {
  const router = useRouter()
  const [status, setStatus] = useState<CustomerAuthStatus>('loading')

  const refresh = useCallback(() => {
    const token = getJwtToken()

    // Missing or non-customer roles leave this tree. Admins go to the desk instead.
    if (!token) {
      setStatus('unauthenticated')
      router.replace('/sign-in')
      return
    }

    const role = getUserRole(token)
    if (isAdminRole(role)) {
      setStatus('forbidden')
      router.replace('/admin/commissions')
      return
    }

    if (role !== 'CUSTOMER') {
      setStatus('unauthenticated')
      router.replace('/sign-in')
      return
    }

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

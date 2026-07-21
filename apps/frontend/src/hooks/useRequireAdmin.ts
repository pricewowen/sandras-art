'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'

import {
  CUSTOMER_POST_LOGIN_PATH,
  getJwtToken,
  getUserRole,
  isAdminRole,
} from '@/lib/auth'

type AdminAuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'forbidden'

/** Requires admin JWT. Guests go to /sign-in. Customers go to /account. */
export function useRequireAdmin(): AdminAuthStatus {
  const router = useRouter()
  const [status, setStatus] = useState<AdminAuthStatus>('loading')

  const refresh = useCallback(() => {
    const token = getJwtToken()

    // Missing token -> sign-in. Non-admin -> account. Else allow the admin tree.
    if (!token) {
      setStatus('unauthenticated')
      router.replace('/sign-in')
      return
    }

    const role = getUserRole(token)
    if (!isAdminRole(role)) {
      setStatus('forbidden')
      router.replace(CUSTOMER_POST_LOGIN_PATH)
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

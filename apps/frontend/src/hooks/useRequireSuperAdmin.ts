'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'

import {
  ADMIN_POST_LOGIN_PATH,
  getJwtToken,
  getUserRole,
  isSuperAdminRole,
} from '@/lib/auth'

export type SuperAdminAuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'forbidden'

/** Requires SUPER_ADMIN JWT. Guests → `/sign-in`; regular admins → `/admin/dashboard`. */
export function useRequireSuperAdmin(): SuperAdminAuthStatus {
  const router = useRouter()
  const [status, setStatus] = useState<SuperAdminAuthStatus>('loading')

  const refresh = useCallback(() => {
    const token = getJwtToken()

    if (!token) {
      setStatus('unauthenticated')
      router.replace('/sign-in')
      return
    }

    const role = getUserRole(token)
    if (!isSuperAdminRole(role)) {
      setStatus('forbidden')
      router.replace(ADMIN_POST_LOGIN_PATH)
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

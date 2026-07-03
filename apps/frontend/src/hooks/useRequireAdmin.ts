'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import {
  CUSTOMER_POST_LOGIN_PATH,
  getJwtToken,
  getUserRole,
  isAdminRole,
} from '@/lib/auth'

export type AdminAuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'forbidden'

/** Requires admin JWT. Guests → `/sign-in`; customers → `/account`. */
export function useRequireAdmin(): AdminAuthStatus {
  const router = useRouter()
  const [status, setStatus] = useState<AdminAuthStatus>('loading')

  useEffect(() => {
    const token = getJwtToken()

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

  return status
}

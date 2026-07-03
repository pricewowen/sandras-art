'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { getJwtToken, getUserRole, isAdminRole } from '@/lib/auth'

export type CustomerAuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'forbidden'

/** Requires customer JWT. Guests → `/sign-in`; admins → `/admin/commissions`. */
export function useRequireCustomer(): CustomerAuthStatus {
  const router = useRouter()
  const [status, setStatus] = useState<CustomerAuthStatus>('loading')

  useEffect(() => {
    const token = getJwtToken()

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

  return status
}

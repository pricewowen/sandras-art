'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

import { getJwtToken, getUserRole } from '@/lib/auth'

/**
 * Shared shell for /account/*. Middleware already requires CUSTOMER.
 * Listens for logout (auth-change) so the session drops without a full reload.
 */
export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()

  useEffect(() => {
    const refresh = () => {
      const token = getJwtToken()
      if (!token || getUserRole(token) !== 'CUSTOMER') {
        router.replace('/sign-in')
      }
    }
    window.addEventListener('auth-change', refresh)
    return () => window.removeEventListener('auth-change', refresh)
  }, [router])

  return children
}

'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

import { getJwtToken, getUserRole } from '@/lib/auth'

/**
 * Shared shell for /account/*.
 * Initial route access is gated by middleware.ts only. This layout does not redirect on first paint.
 * The auth-change listener handles logout or role change without a full page reload.
 */
export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()

  useEffect(() => {
    const refresh = () => {
      const token = getJwtToken()
      // Fired after clearJwtToken or setJwtToken. Sends staff and signed-out users to sign in.
      if (!token || getUserRole(token) !== 'CUSTOMER') {
        router.replace('/sign-in')
      }
    }
    window.addEventListener('auth-change', refresh)
    return () => window.removeEventListener('auth-change', refresh)
  }, [router])

  return children
}

'use client'

// Shared shell for /account/*.
// Initial route access is gated by middleware.ts only. This layout does not redirect on first paint.
// The auth-change listener handles logout or role change without a full page reload.
// CUSTOMER role only. Admin JWTs are sent back to /sign-in so desk accounts stay out of customer pages.
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

import { getJwtToken, getUserRole } from '@/lib/auth'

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

  // Children are customer settings, orders, and commissions pages under this gate.
  return children
}

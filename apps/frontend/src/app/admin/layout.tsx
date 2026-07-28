'use client'

// Root admin layout.
// Initial route access is gated by middleware.ts only. This layout does not redirect on first paint.
// AdminShell wraps desk nav. auth-change handles logout without a full reload.
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

import AdminShell from '@/components/admin/AdminShell'
import { AdminAiSettingsProvider } from '@/components/admin/AdminAiSettingsProvider'
import { getJwtToken, isAdminRole, getUserRole } from '@/lib/auth'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()

  useEffect(() => {
    const refresh = () => {
      const token = getJwtToken()
      // Fired after clearJwtToken or setJwtToken. Sends customers and signed-out users to sign in.
      if (!token || !isAdminRole(getUserRole(token))) {
        router.replace('/sign-in')
      }
    }
    window.addEventListener('auth-change', refresh)
    return () => window.removeEventListener('auth-change', refresh)
  }, [router])

  return (
    <AdminAiSettingsProvider>
      <AdminShell>{children}</AdminShell>
    </AdminAiSettingsProvider>
  )
}

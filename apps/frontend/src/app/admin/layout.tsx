'use client'

// Root admin layout. Middleware already enforced ADMIN/SUPER_ADMIN on /admin/*.
// AdminShell wraps desk nav. Session refresh on logout uses auth-change → soft navigation.
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

import AdminShell from '@/components/admin/AdminShell'
import { getJwtToken, isAdminRole, getUserRole } from '@/lib/auth'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()

  useEffect(() => {
    const refresh = () => {
      const token = getJwtToken()
      if (!token || !isAdminRole(getUserRole(token))) {
        router.replace('/sign-in')
      }
    }
    window.addEventListener('auth-change', refresh)
    return () => window.removeEventListener('auth-change', refresh)
  }, [router])

  return <AdminShell>{children}</AdminShell>
}

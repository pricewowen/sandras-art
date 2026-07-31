'use client'

// Client gate for /admin and /account after middleware already allowed the first paint.
// Middleware only decodes the HttpOnly jwt cookie on the Edge. It does not call auth-service.
// This gate re-checks live session via GET /api/auth/session (BFF then gateway /auth/me).
// Re-runs on mount, auth-change, and window focus so a cleared cookie still redirects.
// Separate from AuthProvider. AuthGate owns redirect side effects. AuthProvider owns shared UI state.
import { useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'

import { fetchAuthSession, isAdminRole, POST_LOGOUT_PATH } from '@/lib/auth'

type AuthGateProps = {
  children: React.ReactNode
  // CUSTOMER for /account. ADMIN for desk pages (ADMIN or SUPER_ADMIN via isAdminRole).
  require: 'CUSTOMER' | 'ADMIN'
}

export default function AuthGate({ children, require }: AuthGateProps) {
  const router = useRouter()

  // Live session check. Soft-fails to signed-out when /api/auth/session is unreachable.
  const refresh = useCallback(() => {
    void fetchAuthSession().then((session) => {
      // No cookie or revoked session. Home matches intentional sign-out (not /sign-in).
      if (!session.authenticated || !session.role) {
        router.replace(POST_LOGOUT_PATH)
        return
      }
      // Desk routes need ADMIN or SUPER_ADMIN. Customers get bounced home.
      if (require === 'ADMIN') {
        if (!isAdminRole(session.role)) router.replace(POST_LOGOUT_PATH)
        return
      }
      // Account routes need CUSTOMER. Staff logged in as admin cannot use /account here.
      if (session.role !== 'CUSTOMER') {
        router.replace(POST_LOGOUT_PATH)
      }
    })
  }, [require, router])

  // Wire listeners once per require/router change. Children still render during the check.
  useEffect(() => {
    refresh()
    // SignInForm and logout fire auth-change after /api/auth/login or logout.
    window.addEventListener('auth-change', refresh)
    // Focus catches cookie changes from another tab.
    window.addEventListener('focus', refresh)
    return () => {
      window.removeEventListener('auth-change', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [refresh])

  // Render children immediately. Middleware already passed. This only redirects if the live check fails.
  return children
}

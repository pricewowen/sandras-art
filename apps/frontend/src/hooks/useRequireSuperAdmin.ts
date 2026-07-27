'use client'

// Route gate for super-admin only features. Stricter than useRequireAdmin.
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'

import {
  ADMIN_POST_LOGIN_PATH,
  getJwtToken,
  getUserRole,
  isSuperAdminRole,
} from '@/lib/auth'

// loading blocks render. forbidden means admin without super-admin, not guest.
export type SuperAdminAuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'forbidden'

// Requires SUPER_ADMIN jwt. Guests go to sign-in. Regular admins go to admin dashboard.
export function useRequireSuperAdmin(): SuperAdminAuthStatus {
  const router = useRouter()
  // Start loading so super-admin UI does not flash before redirect.
  const [status, setStatus] = useState<SuperAdminAuthStatus>('loading')

  // Only SUPER_ADMIN in the jwt role claim may remain on this route.
  const refresh = useCallback(() => {
    // Cookie read is the gate input. Missing token means guest.
    const token = getJwtToken()

    if (!token) {
      setStatus('unauthenticated')
      // Guest path goes to sign-in before any super-admin UI renders.
      router.replace('/sign-in')
      return
    }

    // Role comes from the jwt middle segment via getUserRole.
    const role = getUserRole(token)
    // Regular ADMIN passes useRequireAdmin but must leave super-admin routes.
    if (!isSuperAdminRole(role)) {
      setStatus('forbidden')
      // Wrong role goes to the normal admin home, not sign-in.
      router.replace(ADMIN_POST_LOGIN_PATH)
      return
    }

    // SUPER_ADMIN confirmed. Caller may render the protected route.
    setStatus('authenticated')
  }, [router])

  useEffect(() => {
    // Run gate on mount then again when login, logout, or tab focus may change jwt.
    refresh()
    window.addEventListener('auth-change', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      window.removeEventListener('auth-change', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [refresh])

  // Pages show spinner while loading and redirect while unauthenticated or forbidden.
  return status
}

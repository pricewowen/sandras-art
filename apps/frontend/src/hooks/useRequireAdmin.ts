'use client'

// Route gate for admin pages. ADMIN and SUPER_ADMIN pass. Others redirect away.
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'

import {
  CUSTOMER_POST_LOGIN_PATH,
  getJwtToken,
  getUserRole,
  isAdminRole,
} from '@/lib/auth'

// loading blocks render until jwt is checked. forbidden means wrong role, not guest.
type AdminAuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'forbidden'

// Requires admin jwt. Guests go to sign-in. Customers go to account.
export function useRequireAdmin(): AdminAuthStatus {
  const router = useRouter()
  // Start loading so protected admin UI does not flash before redirect.
  const [status, setStatus] = useState<AdminAuthStatus>('loading')

  // Read jwt from cookie and enforce admin or super-admin role on every check.
  const refresh = useCallback(() => {
    // Cookie read is the gate input. Missing token means guest.
    const token = getJwtToken()

    // No token means guest. Send to sign-in and mark unauthenticated.
    if (!token) {
      setStatus('unauthenticated')
      router.replace('/sign-in')
      return
    }

    // Decode role from jwt. isAdminRole accepts ADMIN and SUPER_ADMIN.
    const role = getUserRole(token)
    if (!isAdminRole(role)) {
      // Signed-in customer or unknown role cannot access admin tree.
      setStatus('forbidden')
      // Wrong role goes to the customer post-login path, not sign-in.
      router.replace(CUSTOMER_POST_LOGIN_PATH)
      return
    }

    // Valid admin jwt. Caller may render the protected admin layout.
    setStatus('authenticated')
  }, [router])

  useEffect(() => {
    // Run gate on mount and whenever auth cookie may have changed.
    refresh()
    // Login and logout dispatch auth-change from token helpers.
    window.addEventListener('auth-change', refresh)
    // Tab focus catches cookie changes from another tab.
    window.addEventListener('focus', refresh)
    return () => {
      window.removeEventListener('auth-change', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [refresh])

  // Pages show spinner while loading and nothing while redirect runs.
  return status
}

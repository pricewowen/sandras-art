'use client'

// Shared auth state for nav, headers, and role-aware UI.
// Session comes from GET /api/auth/session. The JWT stays in an HttpOnly cookie.
// The browser never reads document.cookie for the token. The BFF session route does.
import { useCallback, useEffect, useState } from 'react'

import {
  fetchAuthSession,
  logoutSession,
  type UserRole,
} from '@/lib/auth'

export function useAuth() {
  // False until /api/auth/session resolves. Header starts signed-out, then updates.
  const [authenticated, setAuthenticated] = useState(false)
  // ADMIN vs CUSTOMER (or null when signed out). Drives admin links and gates.
  const [role, setRole] = useState<UserRole | null>(null)
  // Display name for the account menu. Null when anonymous or profile has none.
  const [firstName, setFirstName] = useState<string | null>(null)
  // Email from the session payload. Used in account summaries, not for the JWT itself.
  const [email, setEmail] = useState<string | null>(null)

  // Re-read HttpOnly session via fetchAuthSession (same-origin /api/auth/session).
  const refresh = useCallback(() => {
    void fetchAuthSession().then((session) => {
      // Soft-fail path lives inside fetchAuthSession. Here we just mirror fields into state.
      setAuthenticated(session.authenticated)
      setRole(session.role)
      setFirstName(session.firstName)
      setEmail(session.email)
    })
  }, [])

  useEffect(() => {
    // First paint: load session once so nav reflects cookie state without a full remount.
    refresh()
    // Login/logout dispatch auth-change so every useAuth consumer updates without polling.
    window.addEventListener('auth-change', refresh)
    // Tab focus re-checks in case another tab signed in or out against the same cookie.
    window.addEventListener('focus', refresh)
    return () => {
      window.removeEventListener('auth-change', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [refresh])

  // Clears the HttpOnly cookie through /api/auth/logout, then callers hear auth-change.
  function signOut() {
    void logoutSession()
  }

  // Consumers only need these fields. Token material never leaves the BFF cookie jar.
  return { authenticated, role, firstName, email, signOut }
}

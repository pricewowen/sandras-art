'use client'

// Shared JWT auth state for nav, headers, and role-aware UI outside route gates.
import { useCallback, useEffect, useState } from 'react'

import { getAuthMe } from '@/lib/api'
import { clearJwtToken, getJwtToken, getUserRole, type UserRole } from '@/lib/auth'

// Reads the jwt cookie and exposes authenticated plus role to any client component.
export function useAuth() {
  // True when a non-expired jwt cookie exists in the browser.
  const [authenticated, setAuthenticated] = useState(false)
  // Role claim from the jwt payload, or null when signed out or expired.
  const [role, setRole] = useState<UserRole | null>(null)
  // Display name for the header Account control. Null until /auth/me loads.
  const [firstName, setFirstName] = useState<string | null>(null)

  // Re-read cookie state so login, logout, and tab focus stay in sync without reload.
  const refresh = useCallback(() => {
    // Cookie read is the single source for signed-in vs guest in this hook.
    const token = getJwtToken()
    // Any present token counts as signed in until getUserRole rejects expiry.
    setAuthenticated(token !== null)
    // Role comes from the jwt middle segment via lib/auth helpers.
    setRole(getUserRole(token))

    // Signed-out path clears the nav label then exits before calling /auth/me.
    if (!token) {
      setFirstName(null)
      return
    }

    // Profile name is not in the JWT. Load it for the nav label.
    void getAuthMe(token)
      .then((res) => {
        // Ignore stale responses after sign-out or token rotation.
        if (getJwtToken() !== token) return
        // Trim empty strings so the Account control can fall back to a generic label.
        const name = res.data.firstName?.trim() || null
        setFirstName(name)
      })
      .catch(() => {
        // Keep prior name on transient failures. Clear only when signed out above.
      })
  }, [])

  useEffect(() => {
    // Initial read on mount before any auth-change event fires.
    refresh()

    // Login and logout dispatch auth-change from setJwtToken and clearJwtToken.
    window.addEventListener('auth-change', refresh)
    // Tab focus re-reads the shared jwt cookie. Same-session Incognito tabs share that jar.
    window.addEventListener('focus', refresh)

    // Drop listeners on unmount so refresh does not run against a dead tree.
    return () => {
      window.removeEventListener('auth-change', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [refresh])

  // Clears the jwt cookie and notifies listeners so gates and nav update together.
  function signOut() {
    clearJwtToken()
  }

  // Consumers use role for admin, customer, or super-admin UI without parsing jwt.
  return { authenticated, role, firstName, signOut }
}

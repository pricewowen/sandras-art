'use client'

// Shared JWT auth state for nav, headers, and role-aware UI outside route gates.
import { useCallback, useEffect, useState } from 'react'

import { clearJwtToken, getJwtToken, getUserRole, type UserRole } from '@/lib/auth'

// Reads the jwt cookie and exposes authenticated plus role to any client component.
export function useAuth() {
  // True when a non-expired jwt cookie exists in the browser.
  const [authenticated, setAuthenticated] = useState(false)
  // Role claim from the jwt payload, or null when signed out or expired.
  const [role, setRole] = useState<UserRole | null>(null)

  // Re-read cookie state so login, logout, and tab focus stay in sync without reload.
  const refresh = useCallback(() => {
    const token = getJwtToken()
    // Any present token counts as signed in until getUserRole rejects expiry.
    setAuthenticated(token !== null)
    // Role comes from the jwt middle segment via lib/auth helpers.
    setRole(getUserRole(token))
  }, [])

  useEffect(() => {
    // Initial read on mount before any auth-change event fires.
    refresh()

    // Login and logout dispatch auth-change from setJwtToken and clearJwtToken.
    window.addEventListener('auth-change', refresh)
    // Tab focus catches cookie changes from another tab or external sign-in.
    window.addEventListener('focus', refresh)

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
  return { authenticated, role, signOut }
}

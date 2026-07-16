'use client'

import { useCallback, useEffect, useState } from 'react'

import { clearJwtToken, getJwtToken, getUserRole, type UserRole } from '@/lib/auth'

export function useAuth() {
  const [authenticated, setAuthenticated] = useState(false)
  const [role, setRole] = useState<UserRole | null>(null)

  // Cookie read plus auth-change/focus events keep authenticated and role in sync.
  const refresh = useCallback(() => {
    const token = getJwtToken()
    setAuthenticated(token !== null)
    setRole(getUserRole(token))
  }, [])

  useEffect(() => {
    refresh()

    window.addEventListener('auth-change', refresh)
    window.addEventListener('focus', refresh)

    return () => {
      window.removeEventListener('auth-change', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [refresh])

  function signOut() {
    clearJwtToken()
  }

  return { authenticated, role, signOut }
}

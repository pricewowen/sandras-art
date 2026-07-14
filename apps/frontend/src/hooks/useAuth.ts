'use client'

import { useCallback, useEffect, useState } from 'react'

import { clearJwtToken, getJwtToken, getUserRole, type UserRole } from '@/lib/auth'
import { clearAdminSiteView } from '@/lib/adminSiteView'

export function useAuth() {
  const [authenticated, setAuthenticated] = useState(false)
  const [role, setRole] = useState<UserRole | null>(null)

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
    clearAdminSiteView()
    clearJwtToken()
  }

  return { authenticated, role, signOut, refresh }
}

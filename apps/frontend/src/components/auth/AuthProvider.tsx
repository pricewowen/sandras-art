'use client'

// Single shared session state for the whole client tree.
// Without this, every useAuth() (header nav, account menu, admin views) would
// each fetch /api/auth/session on mount and again on every window focus.
// Session hop: GET /api/auth/session then BFF reads HttpOnly jwt cookie then gateway /auth/me.
// Browser JS never reads document.cookie for the token. Login and verify write the cookie elsewhere.
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

import {
  fetchAuthSession,
  logoutSession,
  type UserRole,
} from '@/lib/auth/auth'

// Shape shared with header, gates, and account menus. No raw JWT field on purpose.
type AuthContextValue = {
  authenticated: boolean
  role: UserRole | null
  firstName: string | null
  email: string | null
  // Clears the HttpOnly cookie via POST /api/auth/logout, then fires auth-change.
  signOut: () => void
  // Force a live session recheck (skips the focus cooldown).
  refresh: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

// Ignore focus-driven refreshes that land within this window (ms).
const FOCUS_REFRESH_COOLDOWN_MS = 30_000

// Mounted once from AuthModalRoot so modal and standalone pages share one session cache.
export function AuthProvider({ children }: { children: ReactNode }) {
  const [authenticated, setAuthenticated] = useState(false)
  const [role, setRole] = useState<UserRole | null>(null)
  const [firstName, setFirstName] = useState<string | null>(null)
  const [email, setEmail] = useState<string | null>(null)
  // Timestamp of the last /api/auth/session hop. Used to throttle focus refreshes.
  const lastFetchAt = useRef(0)

  // Soft session read. force=true after login, logout, verify-email, or auth-change.
  const refresh = useCallback((force = false) => {
    const now = Date.now()
    // Focus spam: skip if we just refreshed unless login/logout forced a refresh.
    if (!force && now - lastFetchAt.current < FOCUS_REFRESH_COOLDOWN_MS) return
    lastFetchAt.current = now
    // fetchAuthSession soft-fails to signed-out when the BFF or gateway is unreachable.
    void fetchAuthSession().then((session) => {
      setAuthenticated(session.authenticated)
      setRole(session.role)
      setFirstName(session.firstName)
      setEmail(session.email)
    })
  }, [])

  useEffect(() => {
    // First paint: force so header and gates see the cookie immediately.
    refresh(true)
    // SignInForm, verify-email, logout, and settings fire this after cookie writes.
    const onAuthChange = () => refresh(true)
    // Window focus catches cookie changes from another tab without a full reload.
    const onFocus = () => refresh(false)
    window.addEventListener('auth-change', onAuthChange)
    window.addEventListener('focus', onFocus)
    return () => {
      window.removeEventListener('auth-change', onAuthChange)
      window.removeEventListener('focus', onFocus)
    }
  }, [refresh])

  // logoutSession posts /api/auth/logout. BFF clears Set-Cookie. No gateway revoke today.
  const signOut = useCallback(() => {
    void logoutSession()
  }, [])

  // Public refresh always forces so callers skip the focus cooldown after cookie changes.
  const value = useMemo(
    () => ({ authenticated, role, firstName, email, signOut, refresh: () => refresh(true) }),
    [authenticated, role, firstName, email, signOut, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// Hook for client UI. hooks/useAuth.ts re-exports this for shorter import paths.
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}

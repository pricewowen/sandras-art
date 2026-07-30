'use client'

// Global modal state so any page can open sign-in without a route change.
// open and switchMode only update React state. JWT hops live in SignInForm via /api/auth/login.
// Session rechecks elsewhere use GET /api/auth/session. This context never reads the cookie.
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
import { usePathname } from 'next/navigation'

// Which form body AuthModal should render while open.
export type AuthModalMode = 'sign-in' | 'sign-up' | 'forgot-password' | 'verify-pending'

// Optional email handoff when switching into verify-pending after a failed sign-in.
type SwitchModeOptions = {
  email?: string
}

type AuthModalContextValue = {
  // True while AuthModal should stay mounted (including exit animation).
  isOpen: boolean
  // Which form body to show. Does not itself call auth-service.
  mode: AuthModalMode
  // Prefill for verify-pending after a failed sign-in that needs email verification.
  pendingEmail: string | null
  // Open overlay on a mode. Optional email for verify-pending handoff.
  open: (mode: AuthModalMode, options?: SwitchModeOptions) => void
  // Hide overlay. Child forms may already have written the HttpOnly jwt cookie.
  close: () => void
  // Swap form body while staying open. Used for forgot and verify-pending hops.
  switchMode: (mode: AuthModalMode, options?: SwitchModeOptions) => void
}

// null outside AuthModalProvider so useAuthModal can throw a clear setup error.
const AuthModalContext = createContext<AuthModalContextValue | null>(null)

// Wraps the app so header buttons can call open('sign-in') from any route.
export function AuthModalProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const [mode, setMode] = useState<AuthModalMode>('sign-in')
  // Carries email from failed sign-in into verify-pending form inside the modal.
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)

  // Update mode and optionally stash email for verify-pending (no /api/auth call here).
  const applyMode = useCallback((nextMode: AuthModalMode, options?: SwitchModeOptions) => {
    setMode(nextMode)
    if (nextMode === 'verify-pending') {
      // Normalize then store so VerifyPendingForm can resend without retyping.
      const email = options?.email?.trim().toLowerCase()
      setPendingEmail(email || null)
    } else {
      // Clear stashed email when leaving verify-pending.
      setPendingEmail(null)
    }
  }, [])

  // Open the overlay on a chosen mode. Forms handle validation then api then JWT.
  const open = useCallback(
    (nextMode: AuthModalMode, options?: SwitchModeOptions) => {
      applyMode(nextMode, options)
      setIsOpen(true)
    },
    [applyMode],
  )

  // Hide the overlay. Exit animation lives in AuthModal.
  const close = useCallback(() => {
    setIsOpen(false)
  }, [])

  // Switch form inside an already-open modal (JWT flow stays in child SignInForm).
  const switchMode = useCallback(
    (nextMode: AuthModalMode, options?: SwitchModeOptions) => {
      applyMode(nextMode, options)
    },
    [applyMode],
  )

  const pathnameRef = useRef(pathname)
  // Close modal on navigation so JWT redirect and modal do not fight each other.
  useEffect(() => {
    if (pathnameRef.current === pathname) return
    pathnameRef.current = pathname
    setIsOpen(false)
  }, [pathname])

  // Stable context value for consumers like header Sign in buttons.
  const value = useMemo(
    () => ({ isOpen, mode, pendingEmail, open, close, switchMode }),
    [isOpen, mode, pendingEmail, open, close, switchMode],
  )

  return <AuthModalContext.Provider value={value}>{children}</AuthModalContext.Provider>
}

// Hook for pages and header controls. Throws if used outside AuthModalProvider.
export function useAuthModal() {
  const context = useContext(AuthModalContext)
  if (!context) {
    throw new Error('useAuthModal must be used within AuthModalProvider')
  }
  return context
}

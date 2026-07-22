'use client'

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

export type AuthModalMode = 'sign-in' | 'sign-up' | 'forgot-password' | 'verify-pending'

type SwitchModeOptions = {
  email?: string
}

type AuthModalContextValue = {
  isOpen: boolean
  mode: AuthModalMode
  /** Prefill for verify-pending (from a failed sign-in). */
  pendingEmail: string | null
  open: (mode: AuthModalMode, options?: SwitchModeOptions) => void
  close: () => void
  switchMode: (mode: AuthModalMode, options?: SwitchModeOptions) => void
}

const AuthModalContext = createContext<AuthModalContextValue | null>(null)

export function AuthModalProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const [mode, setMode] = useState<AuthModalMode>('sign-in')
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)

  const applyMode = useCallback((nextMode: AuthModalMode, options?: SwitchModeOptions) => {
    setMode(nextMode)
    if (nextMode === 'verify-pending') {
      const email = options?.email?.trim().toLowerCase()
      setPendingEmail(email || null)
    } else {
      setPendingEmail(null)
    }
  }, [])

  const open = useCallback(
    (nextMode: AuthModalMode, options?: SwitchModeOptions) => {
      applyMode(nextMode, options)
      setIsOpen(true)
    },
    [applyMode],
  )

  const close = useCallback(() => {
    setIsOpen(false)
  }, [])

  const switchMode = useCallback(
    (nextMode: AuthModalMode, options?: SwitchModeOptions) => {
      applyMode(nextMode, options)
    },
    [applyMode],
  )

  const pathnameRef = useRef(pathname)
  useEffect(() => {
    if (pathnameRef.current === pathname) return
    pathnameRef.current = pathname
    setIsOpen(false)
  }, [pathname])

  const value = useMemo(
    () => ({ isOpen, mode, pendingEmail, open, close, switchMode }),
    [isOpen, mode, pendingEmail, open, close, switchMode],
  )

  return <AuthModalContext.Provider value={value}>{children}</AuthModalContext.Provider>
}

export function useAuthModal() {
  const context = useContext(AuthModalContext)
  if (!context) {
    throw new Error('useAuthModal must be used within AuthModalProvider')
  }
  return context
}

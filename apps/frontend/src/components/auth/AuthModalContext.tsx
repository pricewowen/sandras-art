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

export type AuthModalMode = 'sign-in' | 'sign-up'

type AuthModalContextValue = {
  isOpen: boolean
  mode: AuthModalMode
  open: (mode: AuthModalMode) => void
  close: () => void
  switchMode: (mode: AuthModalMode) => void
}

const AuthModalContext = createContext<AuthModalContextValue | null>(null)

export function AuthModalProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const [mode, setMode] = useState<AuthModalMode>('sign-in')

  const open = useCallback((nextMode: AuthModalMode) => {
    // Mode plus open flag. Body scroll locks while the overlay is up.
    setMode(nextMode)
    setIsOpen(true)
    document.body.style.overflow = 'hidden'
  }, [])

  const close = useCallback(() => {
    setIsOpen(false)
    // Body scroll is restored after the modal exit animation finishes.
  }, [])

  const switchMode = useCallback((nextMode: AuthModalMode) => {
    setMode(nextMode)
  }, [])

  useEffect(() => {
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  // Close overlay when the route changes (e.g. user clicked a nav link).
  const pathnameRef = useRef(pathname)
  useEffect(() => {
    if (pathnameRef.current === pathname) return
    pathnameRef.current = pathname
    setIsOpen(false)
    document.body.style.overflow = ''
  }, [pathname])

  const value = useMemo(
    () => ({ isOpen, mode, open, close, switchMode }),
    [isOpen, mode, open, close, switchMode],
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

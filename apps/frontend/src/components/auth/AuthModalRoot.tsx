'use client'

// Root-layout shell for the in-app auth overlay.
// Provider state stays here. Form then validation then api.ts then auth-service hops live inside the child forms.
import { AuthModalProvider } from '@/components/auth/AuthModalContext'
import AuthModal from '@/components/auth/AuthModal'
import type { ReactNode } from 'react'

// Mounts AuthModalProvider and overlay sibling to {children} in root layout.
// Any page can then call useAuthModal().open without changing the route.
export default function AuthModalRoot({ children }: { children: ReactNode }) {
  // Provider wraps the tree so header Sign in can open the modal from any route.
  // AuthModal sits beside children so the overlay covers every page without a route change.
  // JWT cookies are never written here. SignInForm owns setJwtToken after login succeeds.
  return (
    <AuthModalProvider>
      {children}
      <AuthModal />
    </AuthModalProvider>
  )
}

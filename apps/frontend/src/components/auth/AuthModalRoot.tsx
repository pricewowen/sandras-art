'use client'

// Root-layout shell for the in-app auth overlay.
// Provider state stays here. Form then validation then /api/auth/* hops live inside the child forms.
import { AuthModalProvider } from '@/components/auth/AuthModalContext'
import AuthModal from '@/components/auth/AuthModal'
import type { ReactNode } from 'react'

// Mounts AuthModalProvider and overlay sibling to {children} in root layout.
// Any page can then call useAuthModal().open without changing the route.
export default function AuthModalRoot({ children }: { children: ReactNode }) {
  // Provider wraps the tree so header Sign in can open the modal from any route.
  // AuthModal sits beside children so the overlay covers every page without a route change.
  // Sign-in goes to POST /api/auth/login. BFF sets HttpOnly jwt. SignInForm never writes document.cookie.
  // Later gates and header use GET /api/auth/session. Middleware only decodes the cookie on Edge.
  return (
    <AuthModalProvider>
      {children}
      <AuthModal />
    </AuthModalProvider>
  )
}

'use client'

// Root-layout shell for the in-app auth overlay and shared session provider.
// Modal path: open overlay on the current route. Standalone path: /sign-in and siblings use AuthStandalonePage.
// Both paths share the same forms. Cookie writes still go through /api/auth/* BFF routes only.
import { AuthModalProvider } from '@/components/auth/AuthModalContext'
import AuthModal from '@/components/auth/AuthModal'
import { AuthProvider } from '@/components/auth/AuthProvider'
import type { ReactNode } from 'react'

// Mounts AuthProvider, AuthModalProvider, and overlay sibling to {children} in root layout.
// Any page can then call useAuthModal().open without changing the route.
export default function AuthModalRoot({ children }: { children: ReactNode }) {
  // AuthProvider wraps the tree so header and gates share one GET /api/auth/session hop.
  // AuthModalProvider holds open/mode state only. It never reads the jwt cookie.
  // AuthModal sits beside children so the overlay covers every page without a route change.
  // Sign-in goes to POST /api/auth/login. BFF sets HttpOnly jwt. SignInForm never writes document.cookie.
  // Sign-up and verify-pending never issue a session. JWT starts after /verify-email completes.
  // Later gates and header use GET /api/auth/session. Middleware only decodes the cookie on Edge.
  return (
    <AuthProvider>
      <AuthModalProvider>
        {children}
        <AuthModal />
      </AuthModalProvider>
    </AuthProvider>
  )
}

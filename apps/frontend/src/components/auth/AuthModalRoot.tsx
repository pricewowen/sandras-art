'use client'

import { AuthModalProvider } from '@/components/auth/AuthModalContext'
import AuthModal from '@/components/auth/AuthModal'
import type { ReactNode } from 'react'

// Mounts AuthModalProvider and overlay sibling to {children} in root layout.
// Any page can then call useAuthModal().open without changing the route.
export default function AuthModalRoot({ children }: { children: ReactNode }) {
  // Provider wraps the tree. AuthModal sits beside children so it overlays every page.
  return (
    <AuthModalProvider>
      {children}
      <AuthModal />
    </AuthModalProvider>
  )
}

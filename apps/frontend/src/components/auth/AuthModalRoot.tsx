'use client'

import { AuthModalProvider } from '@/components/auth/AuthModalContext'
import AuthModal from '@/components/auth/AuthModal'
import type { ReactNode } from 'react'

// Mounts AuthModalProvider and overlay sibling to {children} in root layout.
export default function AuthModalRoot({ children }: { children: ReactNode }) {
  // Provider plus overlay so any page can open sign-in without a route change.
  return (
    <AuthModalProvider>
      {children}
      <AuthModal />
    </AuthModalProvider>
  )
}
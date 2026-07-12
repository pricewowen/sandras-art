'use client'

import { AuthModalProvider } from '@/components/auth/AuthModalContext'
import AuthModal from '@/components/auth/AuthModal'
import type { ReactNode } from 'react'

export default function AuthModalRoot({ children }: { children: ReactNode }) {
  return (
    <AuthModalProvider>
      {children}
      <AuthModal />
    </AuthModalProvider>
  )
}

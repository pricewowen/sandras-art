'use client'

import { useRequireCustomer } from '@/hooks/useRequireCustomer'

// Shared gate for /account/* routes. Children mount only after a customer JWT passes.
export default function AccountLayout({ children }: { children: React.ReactNode }) {
  // Require a customer JWT before any account page mounts its API calls.
  const status = useRequireCustomer()

  // Hook may redirect to sign-in. Show a quiet loading shell until authenticated.
  if (status !== 'authenticated') {
    return (
      <div className="p-6" aria-live="polite">
        Loading...
      </div>
    )
  }

  return children
}

'use client'

import { useRequireCustomer } from '@/hooks/useRequireCustomer'

/**
 * Shared gate for every /account/* route.
 * useRequireCustomer checks the JWT cookie then redirects to /sign-in when missing or not a customer.
 * Children mount only after status becomes authenticated, so list and detail pages can call APIs safely.
 */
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

  // Authenticated customer. Nested pages own their own Bearer fetches.
  return children
}

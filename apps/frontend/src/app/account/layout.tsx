'use client'

import { useRequireCustomer } from '@/hooks/useRequireCustomer'

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  // Require a customer JWT before any account page mounts its API calls.
  const status = useRequireCustomer()

  if (status !== 'authenticated') {
    return (
      <div className="p-6" aria-live="polite">
        Loading...
      </div>
    )
  }

  return children
}

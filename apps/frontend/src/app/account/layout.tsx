'use client'

import { useRequireCustomer } from '@/hooks/useRequireCustomer'

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  // Customer JWT gate before account page content mounts.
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

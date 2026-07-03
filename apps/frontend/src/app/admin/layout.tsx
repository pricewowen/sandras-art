'use client'

import { useRequireAdmin } from '@/hooks/useRequireAdmin'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const status = useRequireAdmin()

  if (status !== 'authenticated') {
    return (
      <div className="p-6" aria-live="polite">
        Loading...
      </div>
    )
  }

  return children
}

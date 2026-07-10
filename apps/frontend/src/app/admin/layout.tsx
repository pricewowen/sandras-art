'use client'

import AdminShell from '@/components/admin/AdminShell'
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

  return <AdminShell>{children}</AdminShell>
}

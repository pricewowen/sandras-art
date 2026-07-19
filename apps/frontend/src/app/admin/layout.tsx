'use client'

import AdminShell from '@/components/admin/AdminShell'
import { useRequireAdmin } from '@/hooks/useRequireAdmin'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // Cookie JWT must be admin before AdminShell mounts the page content.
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

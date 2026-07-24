'use client'

// Root admin layout. JWT admin gate then shared AdminShell wrapper.
// Data hop: useRequireAdmin then AdminShell then nested desk pages.
import AdminShell from '@/components/admin/AdminShell'
import { useRequireAdmin } from '@/hooks/useRequireAdmin'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // Cookie JWT must be admin role before AdminShell mounts page content.
  const status = useRequireAdmin()

  // Hook redirects to sign in when token is missing or not admin.
  if (status !== 'authenticated') {
    return (
      <div className="p-6" aria-live="polite">
        Loading...
      </div>
    )
  }

  return <AdminShell>{children}</AdminShell>
}

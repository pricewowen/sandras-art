'use client'

// Root admin layout. JWT admin gate then shared AdminShell wrapper.
// Data hop: cookie JWT through useRequireAdmin then AdminShell then nested desk pages.
// Every /admin/* route inherits this gate. Staff-only pages add SUPER_ADMIN gates on top.
import AdminShell from '@/components/admin/AdminShell'
import { useRequireAdmin } from '@/hooks/useRequireAdmin'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // Cookie JWT must be ADMIN or SUPER_ADMIN before AdminShell mounts page content.
  const status = useRequireAdmin()

  // Hook redirects to sign in when the token is missing or the role is not admin.
  // Children stay unmounted until status becomes authenticated.
  if (status !== 'authenticated') {
    return (
      <div className="p-6" aria-live="polite">
        Loading...
      </div>
    )
  }

  // Authenticated admin JWT. AdminShell wraps desk nav around nested page children.
  return <AdminShell>{children}</AdminShell>
}

'use client'

// Extra gate on users route. Only super admin JWT may manage desk accounts.
// useRequireSuperAdmin redirects non-super admins away before the page mounts.
import { useRequireSuperAdmin } from '@/hooks/useRequireSuperAdmin'

export default function AdminUsersGate({ children }: { children: React.ReactNode }) {
  const status = useRequireSuperAdmin()

  // Hold a loading shell while the hook checks role or redirects.
  if (status !== 'authenticated') {
    return (
      <div className="p-6" aria-live="polite">
        Loading...
      </div>
    )
  }

  return <>{children}</>
}

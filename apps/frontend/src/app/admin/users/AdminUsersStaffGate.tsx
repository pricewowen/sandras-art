'use client'

// SUPER_ADMIN-only gate for staff create/edit under /admin/users.
import { useRequireSuperAdmin } from '@/hooks/useRequireSuperAdmin'

export default function AdminUsersStaffGate({
  children,
}: {
  children: React.ReactNode
}) {
  const status = useRequireSuperAdmin()

  if (status !== 'authenticated') {
    return (
      <div className="p-6" aria-live="polite">
        Loading...
      </div>
    )
  }

  return <>{children}</>
}

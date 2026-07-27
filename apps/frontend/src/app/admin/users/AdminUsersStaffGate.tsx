'use client'

// SUPER_ADMIN-only gate for staff create and edit under /admin/users.
// Data hop: cookie JWT role check then Add admin or Edit admin form mounts.
// Regular ADMIN users are redirected away and never see staff forms.
import { useRequireSuperAdmin } from '@/hooks/useRequireSuperAdmin'

export default function AdminUsersStaffGate({
  children,
}: {
  children: React.ReactNode
}) {
  // useRequireSuperAdmin requires role SUPER_ADMIN. ADMIN alone is not enough.
  const status = useRequireSuperAdmin()

  // Loading placeholder while the SUPER_ADMIN check runs. Children stay unmounted.
  if (status !== 'authenticated') {
    return (
      <div className="p-6" aria-live="polite">
        Loading...
      </div>
    )
  }

  // SUPER_ADMIN JWT confirmed. Staff create or edit children can call admin user APIs.
  return <>{children}</>
}

'use client'

// Users desk gate for any admin JWT.
// Cookie token must be ADMIN or SUPER_ADMIN before customer list or edit pages mount.
// Staff create and edit stay behind AdminUsersStaffGate (SUPER_ADMIN only).
import { useRequireAdmin } from '@/hooks/useRequireAdmin'

export default function AdminUsersGate({ children }: { children: React.ReactNode }) {
  // useRequireAdmin reads the cookie JWT then redirects when the role is not admin.
  const status = useRequireAdmin()

  // Loading placeholder while the hook checks the token. Children stay unmounted.
  if (status !== 'authenticated') {
    return (
      <div className="p-6" aria-live="polite">
        Loading...
      </div>
    )
  }

  // Authenticated admin JWT. Nested pages can call auth-service user endpoints.
  return <>{children}</>
}

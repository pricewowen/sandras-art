'use client'

// Users desk gate: any admin JWT. Staff create/edit stays behind AdminUsersStaffGate.
import { useRequireAdmin } from '@/hooks/useRequireAdmin'

export default function AdminUsersGate({ children }: { children: React.ReactNode }) {
  const status = useRequireAdmin()

  if (status !== 'authenticated') {
    return (
      <div className="p-6" aria-live="polite">
        Loading...
      </div>
    )
  }

  return <>{children}</>
}

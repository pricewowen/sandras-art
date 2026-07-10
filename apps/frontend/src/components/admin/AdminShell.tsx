'use client'

import { useRouter } from 'next/navigation'

import AdminNav from '@/components/admin/AdminNav'
import { clearJwtToken } from '@/lib/auth'

interface AdminShellProps {
  children: React.ReactNode
}

export default function AdminShell({ children }: AdminShellProps) {
  const router = useRouter()

  function handleSignOut() {
    clearJwtToken()
    router.replace('/sign-in')
  }

  return (
    <div className="admin-shell">
      <div className="admin-shell__header">
        <div className="admin-shell__header-inner">
          <p className="admin-shell__eyebrow">Admin</p>
          <AdminNav />
          <button
            type="button"
            className="admin-shell__sign-out field-control"
            onClick={handleSignOut}
          >
            Sign out
          </button>
        </div>
      </div>
      <div className="admin-shell__content">{children}</div>
    </div>
  )
}

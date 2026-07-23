'use client'

// Extra gate on users route. Only super admin JWT may manage desk accounts.
import { useRequireSuperAdmin } from '@/hooks/useRequireSuperAdmin'

export default function AdminUsersLayout({ children }: { children: React.ReactNode }) {
    // Hook redirects non super admins away from auth user management APIs.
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
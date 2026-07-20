'use client'

import { useRequireSuperAdmin } from '@/hooks/useRequireSuperAdmin'

export default function AdminUsersLayout({ children }: { children: React.ReactNode }) {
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
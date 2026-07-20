'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import {
    ADMIN_POST_LOGIN_PATH,
    getJwtToken,
    getUserRole,
    isSuperAdminRole,
} from '@/lib/auth'

export type SuperAdminAuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'forbidden'

/** Requires SUPER_ADMIN JWT. Guests → `/sign-in`; regular admins → `/admin/dashboard`. */
export function useRequireSuperAdmin(): SuperAdminAuthStatus {
    const router = useRouter()
    const [status, setStatus] = useState<SuperAdminAuthStatus>('loading')

    useEffect(() => {
        const token = getJwtToken()

        if (!token) {
            setStatus('unauthenticated')
            router.replace('/sign-in')
            return
        }

        const role = getUserRole(token)
        if (!isSuperAdminRole(role)) {
            setStatus('forbidden')
            router.replace(ADMIN_POST_LOGIN_PATH)
            return
        }

        setStatus('authenticated')
    }, [router])

    return status
}
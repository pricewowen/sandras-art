'use client'

// Loads whether desk AI help is enabled. Studio settings are the source of truth.
import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

import { getAdminAiSettings } from '@/lib/api'
import { handleUnauthorizedError } from '@/lib/authApiError'
import { getJwtToken } from '@/lib/auth'

export type AdminAiEnabledState = {
  // True means desk recommendation UI may show. False hides those tools.
  enabled: boolean
  // True while the settings request is in flight.
  loading: boolean
}

/** Fetches AI enabled flag for hiding desk recommendation UI. Defaults to true while loading. */
export function useAdminAiEnabled(): AdminAiEnabledState {
  const router = useRouter()
  // Fail open while loading so a slow settings call does not hide tools briefly.
  const [enabled, setEnabled] = useState(true)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    // Admin jwt is required. Guests skip the fetch and leave the default enabled flag.
    const token = getJwtToken()
    if (!token) {
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      // getAdminAiSettings goes to the API helper then gateway then the admin settings endpoint.
      const res = await getAdminAiSettings(token)
      // Server boolean becomes the desk UI visibility flag.
      setEnabled(Boolean(res.data.enabled))
    } catch (err) {
      // Expired or invalid jwt clears the session then sends the admin to sign-in.
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace('/sign-in'),
        })
      ) {
        return
      }
      // Fail open on load errors so a settings blip does not hide tools unexpectedly.
      setEnabled(true)
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    // Load once on mount. Settings changes elsewhere require a remount or page refresh.
    void load()
  }, [load])

  // Callers use enabled to show or hide desk AI recommendation panels.
  return { enabled, loading }
}

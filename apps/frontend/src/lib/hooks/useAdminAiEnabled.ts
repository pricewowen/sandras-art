'use client'

// Loads whether desk AI help is enabled (Studio settings SoT).
import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

import { getAdminAiSettings } from '@/lib/api'
import { clearJwtToken, getJwtToken } from '@/lib/auth'

export type AdminAiEnabledState = {
  enabled: boolean
  loading: boolean
}

/** Fetches AI enabled flag for hiding desk recommendation UI. Defaults to true while loading. */
export function useAdminAiEnabled(): AdminAiEnabledState {
  const router = useRouter()
  const [enabled, setEnabled] = useState(true)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const token = getJwtToken()
    if (!token) {
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const res = await getAdminAiSettings(token)
      setEnabled(Boolean(res.data.enabled))
    } catch (err) {
      if (err instanceof Error && err.message === 'Unauthorized') {
        clearJwtToken()
        router.replace('/sign-in')
        return
      }
      // Fail open on load errors so a settings blip does not hide tools unexpectedly.
      setEnabled(true)
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    void load()
  }, [load])

  return { enabled, loading }
}

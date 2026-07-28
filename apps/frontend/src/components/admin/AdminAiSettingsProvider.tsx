'use client'

// Prefetches desk AI enabled flag once for the whole /admin tree.
// Edit listing and commission forms then share one settings hop instead of starting late.
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useRouter } from 'next/navigation'

import { getAdminAiSettings } from '@/lib/api'
import { handleUnauthorizedError } from '@/lib/authApiError'
import { getJwtToken } from '@/lib/auth'

export type AdminAiEnabledState = {
  enabled: boolean
  loading: boolean
}

const AdminAiSettingsContext = createContext<AdminAiEnabledState | null>(null)

export function AdminAiSettingsProvider({ children }: { children: ReactNode }) {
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
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace('/sign-in'),
        })
      ) {
        return
      }
      setEnabled(true)
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    void load()
  }, [load])

  const value = useMemo(
    () => ({ enabled, loading }),
    [enabled, loading],
  )

  return (
    <AdminAiSettingsContext.Provider value={value}>
      {children}
    </AdminAiSettingsContext.Provider>
  )
}

/** Reads AI desk visibility from the admin layout provider, or loads once if used outside it. */
export function useAdminAiEnabled(): AdminAiEnabledState {
  const ctx = useContext(AdminAiSettingsContext)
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
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace('/sign-in'),
        })
      ) {
        return
      }
      setEnabled(true)
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    if (ctx) return
    void load()
  }, [ctx, load])

  if (ctx) return ctx
  return { enabled, loading }
}

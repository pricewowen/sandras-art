'use client'

import { useCallback, useState } from 'react'

import { checkoutArtwork } from '@/lib/api'
import { getJwtEmail } from '@/lib/auth'

export type PurchaseState = {
  busy: boolean
  error: string | null
  notice: string | null
  purchase: () => Promise<void>
}

export function useArtworkPurchase(artworkId: string): PurchaseState {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const purchase = useCallback(async () => {
    if (busy) return
    setBusy(true)
    setError(null)
    setNotice(null)

    try {
      const email = getJwtEmail()
      const result = await checkoutArtwork(artworkId, email)

      if (!result.success) {
        throw new Error(result.message?.trim() || 'Checkout could not start.')
      }

      const checkoutUrl = result.checkoutUrl?.trim()
      if (checkoutUrl) {
        window.location.assign(checkoutUrl)
        return
      }

      setNotice(
        result.message?.trim() ||
          'Online checkout is not configured yet. No charge was started.',
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout could not start.')
    } finally {
      setBusy(false)
    }
  }, [artworkId, busy])

  return { busy, error, notice, purchase }
}

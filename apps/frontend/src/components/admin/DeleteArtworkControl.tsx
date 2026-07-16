'use client'

import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { deleteArtwork } from '@/lib/api'
import { getJwtToken } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import { useCallback, useState, type ReactNode } from 'react'

type DeleteArtworkControlProps = {
  artworkId: string
  artworkTitle: string
  listing: 'shop' | 'portfolio'
  /** Where to go after a successful delete. */
  redirectHref: string
  /** Trigger button (or custom control). Receives openConfirm + busy. */
  children: (args: {
    openConfirm: () => void
    deleting: boolean
    disabled: boolean
  }) => ReactNode
}

/**
 * Shared soft-delete flow for shop listings and portfolio works.
 * ConfirmDialog then removes from catalog without orphaning order soft-refs.
 */
export default function DeleteArtworkControl({
  artworkId,
  artworkTitle,
  listing,
  redirectHref,
  children,
}: DeleteArtworkControlProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | undefined>()

  const noun = listing === 'shop' ? 'listing' : 'work'
  const title = listing === 'shop' ? `Delete listing ${artworkTitle}?` : `Delete work ${artworkTitle}?`
  const confirmLabel =
    deleting ? 'Deleting…' : listing === 'shop' ? 'Delete listing' : 'Delete work'

  const openConfirm = useCallback(() => {
    setError(undefined)
    setOpen(true)
  }, [])

  async function onConfirm() {
    const token = getJwtToken()
    if (!token) {
      setError('Please sign in again to delete.')
      return
    }

    setDeleting(true)
    setError(undefined)
    try {
      // JWT delete then navigate back to the catalog list for this listing.
      await deleteArtwork(token, artworkId)
      setOpen(false)
      router.push(redirectHref)
      router.refresh()
    } catch (err) {
      const raw =
        err instanceof Error && err.message
          ? err.message.trim()
          : `Could not delete this ${noun}. Try again.`
      setError(/[.!?)]$/.test(raw) ? raw : `${raw}.`)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      {children({ openConfirm, deleting, disabled: deleting })}
      <ConfirmDialog
        open={open}
        title={title}
        confirmLabel={confirmLabel}
        cancelLabel="Keep it"
        danger
        busy={deleting}
        onCancel={() => {
          if (!deleting) setOpen(false)
        }}
        onConfirm={() => {
          if (!deleting) void onConfirm()
        }}
      >
        <p>
          This removes it from the {listing === 'shop' ? 'shop' : 'portfolio'} catalog and deletes
          its photos from storage. You will not be able to restore it from the admin screens.
        </p>
        {listing === 'shop' ? (
          <p>Existing customer orders are not erased — they keep the purchased title and price.</p>
        ) : null}
        {error ? (
          <p className="studio-confirm__error" role="alert">
            {error}
          </p>
        ) : null}
      </ConfirmDialog>
    </>
  )
}

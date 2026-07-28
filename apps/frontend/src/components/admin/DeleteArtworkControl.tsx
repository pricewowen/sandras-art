'use client'

// Shared confirm-then-delete flow for shop listings and portfolio works.
// Data hop: ConfirmDialog then deleteArtwork with admin JWT then redirect to catalog.
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { deleteArtwork } from '@/lib/api'
import { getJwtToken } from '@/lib/auth'
import { handleUnauthorizedError } from '@/lib/authApiError'
import { useRouter } from 'next/navigation'
import { useCallback, useState, type ReactNode } from 'react'

type DeleteArtworkControlProps = {
  artworkId: string
  artworkTitle: string
  listing: 'shop' | 'portfolio'
  // Catalog list to return to after gateway DELETE succeeds.
  redirectHref: string
  // Render prop supplies the trigger button and busy state.
  children: (args: {
    openConfirm: () => void
    deleting: boolean
    disabled: boolean
  }) => ReactNode
}

// ConfirmDialog then DELETE through artwork gateway with admin JWT.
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

  // Gateway DELETE removes catalog row and stored images.
  async function onConfirm() {
    const token = getJwtToken()
    if (!token) {
      setError('Please sign in again to delete.')
      return
    }

    setDeleting(true)
    setError(undefined)
    try {
      // api.ts then gateway then artwork-service then DB and blob delete.
      await deleteArtwork(token, artworkId)
      setOpen(false)
      // Refresh server components so the list drops the removed row.
      router.push(redirectHref)
      router.refresh()
    } catch (err) {
      // JWT 401 clears session then goes to unauthorized. Other errors stay in the dialog.
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace('/unauthorized'),
        })
      ) {
        return
      }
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
        cancelLabel={listing === 'shop' ? 'Keep listing' : 'Keep work'}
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
          This removes it from the {listing === 'shop' ? 'shop' : 'portfolio'} and deletes
          its photos. This cannot be undone.
        </p>
        {listing === 'shop' ? (
          <p>Existing orders keep the purchased title and price.</p>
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

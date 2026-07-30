'use client'

import { userFacingError } from '@/lib/errors/userFacingMessage'

// Shared confirm-then-delete flow for shop listings and portfolio works.
// Data hop: ConfirmDialog then deleteArtwork through BFF /api/v1 with session cookie then redirect to catalog.
// Soft delete removes the catalog row and blob images. Existing shop orders keep title and price.
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { deleteArtwork } from '@/lib/api'
import { handleUnauthorizedError } from '@/lib/auth'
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

// ConfirmDialog then DELETE through artwork gateway with BFF session cookie.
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
    setDeleting(true)
    setError(undefined)
    try {
      await deleteArtwork(artworkId)
      setOpen(false)
      // Refresh server components so the list drops the removed row.
      router.push(redirectHref)
      router.refresh()
    } catch (err) {
      // BFF session 401 clears cookie then goes to unauthorized. Other errors stay in the dialog.
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace('/unauthorized'),
        })
      ) {
        return
      }
      const raw =
        userFacingError(err, `Could not delete this ${noun}. Try again.`)
      setError(/[.!?)]$/.test(raw) ? raw : `${raw}.`)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      {/* Parent supplies the trigger. openConfirm opens the danger ConfirmDialog. */}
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
          // Confirm then deleteArtwork through BFF with the admin JWT session cookie.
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

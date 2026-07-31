import { userFacingError } from '@/lib/errors/userFacingMessage'

// Shared confirm-then-disable flow for customer and ADMIN account settings.
// Data hop: ConfirmDialog then disableAuthMe through BFF /api/v1 with session cookie,
// then logoutSession clears the HttpOnly jwt and redirect home.
// Soft disable sets enabled=false. SUPER_ADMIN is rejected by auth-service and hidden in UI.
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { disableAuthMe } from '@/lib/api'
import { handleUnauthorizedError, logoutSession, POST_LOGOUT_PATH } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import { useCallback, useState, type ReactNode } from 'react'

type DisableAccountControlProps = {
  // Render prop supplies the trigger button and busy state.
  children: (args: {
    openConfirm: () => void
    disabling: boolean
    disabled: boolean
  }) => ReactNode
}

// ConfirmDialog then DELETE /auth/me through the BFF with the session cookie.
export default function DisableAccountControl({ children }: DisableAccountControlProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [disabling, setDisabling] = useState(false)
  const [error, setError] = useState<string | undefined>()

  const openConfirm = useCallback(() => {
    setError(undefined)
    setOpen(true)
  }, [])

  // Gateway DELETE soft-disables the row. Cookie clear happens after success.
  async function onConfirm() {
    setDisabling(true)
    setError(undefined)
    try {
      await disableAuthMe()
      setOpen(false)
      // Drop the session so middleware and AuthGate match signed-out immediately.
      await logoutSession()
      router.replace(POST_LOGOUT_PATH)
      router.refresh()
    } catch (err) {
      // BFF session 401 clears cookie then goes home. Other errors stay in the dialog.
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace(POST_LOGOUT_PATH),
        })
      ) {
        return
      }
      const raw = userFacingError(err, 'Could not disable this account. Try again.')
      setError(/[.!?)]$/.test(raw) ? raw : `${raw}.`)
    } finally {
      setDisabling(false)
    }
  }

  return (
    <>
      {/* Parent supplies the trigger. openConfirm opens the danger ConfirmDialog. */}
      {children({ openConfirm, disabling, disabled: disabling })}
      <ConfirmDialog
        open={open}
        title="Disable account?"
        confirmLabel={disabling ? 'Disabling…' : 'Disable account'}
        cancelLabel="Keep account"
        danger
        busy={disabling}
        onCancel={() => {
          if (!disabling) setOpen(false)
        }}
        onConfirm={() => {
          // Confirm then disableAuthMe through BFF with the JWT session cookie.
          if (!disabling) void onConfirm()
        }}
      >
        <p>
          This signs you out and blocks sign-in for this account. Contact the studio if you need
          it turned back on.
        </p>
        {error ? (
          <p className="studio-confirm__error" role="alert">
            {error}
          </p>
        ) : null}
      </ConfirmDialog>
    </>
  )
}

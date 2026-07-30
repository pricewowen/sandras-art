'use client'

// Modal confirm dialog with backdrop dismiss, Escape, and body scroll lock.
// Portaled to document.body so fixed overlay is never clipped by ancestor transforms
// such as ScrollReveal, and always covers header plus footer.
// Presentational confirm shell. Parent onConfirm owns the destructive API call
// (for example delete artwork through the BFF) and busy state while it runs.
import { Button } from '@/components/ui/Button'
import { acquireBodyScrollLock } from '@/lib/ui'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

type ConfirmDialogProps = {
  open: boolean
  title: string
  children: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  /** Dangerous confirm (delete) uses primary styling with danger class. */
  danger?: boolean
  /** Disable actions while an async confirm is in flight. */
  busy?: boolean
  onConfirm: () => void
  onCancel: () => void
}

/**
 * Centered confirm dialog matching auth modal backdrop and surface language.
 * Renders nothing when closed so it does not sit in the accessibility tree.
 */
export default function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  // Stable id ties the dialog label to the title heading.
  const titleId = useId()
  // Cancel is the safer default focus target when the dialog opens.
  const cancelRef = useRef<HTMLButtonElement>(null)
  // Portal only after mount so SSR and the first client paint stay in sync.
  const [portalReady, setPortalReady] = useState(false)

  useEffect(() => {
    setPortalReady(true)
  }, [])

  // Open focuses Cancel, traps Escape, and locks body scroll until close.
  useEffect(() => {
    if (!open) return
    cancelRef.current?.focus()

    function onKeyDown(event: KeyboardEvent) {
      // Escape cancels unless an async confirm is still running.
      if (event.key === 'Escape' && !busy) {
        event.preventDefault()
        onCancel()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    const releaseScrollLock = acquireBodyScrollLock()

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      releaseScrollLock()
    }
  }, [open, onCancel, busy])

  if (!open || !portalReady) return null

  return createPortal(
    <div className="studio-confirm" role="presentation">
      {/* Backdrop click cancels unless an async confirm is in flight. */}
      <button
        type="button"
        className="studio-confirm__backdrop"
        aria-label="Dismiss"
        disabled={busy}
        onClick={() => {
          if (!busy) onCancel()
        }}
      />
      <div
        className="studio-confirm__dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-busy={busy || undefined}
      >
        <div className="studio-confirm__body">
          <h2 id={titleId} className="studio-confirm__title font-display">
            {title}
          </h2>
          <div className="studio-confirm__copy">{children}</div>
          <div className="studio-confirm__actions">
            <Button
              ref={cancelRef}
              type="button"
              variant="secondary"
              disabled={busy}
              onClick={onCancel}
            >
              {cancelLabel}
            </Button>
            {/* Danger adds the red confirm class for delete style actions. */}
            <Button
              type="button"
              variant="primary"
              className={danger ? 'studio-confirm__confirm--danger' : undefined}
              disabled={busy}
              onClick={() => {
                // Ignore a second click while the parent async confirm is still running.
                if (!busy) onConfirm()
              }}
            >
              {confirmLabel}
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

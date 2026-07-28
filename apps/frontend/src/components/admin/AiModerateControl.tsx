'use client'

// Soft AI content check for customer-submitted text only (advisory, never blocks).
// Data hop: button click then aiModerate in api.ts then gateway then AI helper. Result stays on screen only.
// Drafts never auto-save. Flagged text does not change commission or order status.
import { useState } from 'react'

import AiAssistButton from '@/components/admin/AiAssistButton'
import { aiModerate } from '@/lib/api'
import { getJwtToken } from '@/lib/auth'
import { handleUnauthorizedError } from '@/lib/authApiError'
import { useRouter } from 'next/navigation'

type AiModerateControlProps = {
  // Customer-submitted text to check (full request brief, description, etc.).
  text: string
  label?: string
  // Parent can disable while a status PATCH is already busy.
  disabled?: boolean
  /**
   * When true, only the button is rendered here.
   * Parent shows the note (for example under Project vision).
   */
  hideNote?: boolean
  onNoteChange?: (note: string) => void
}

export default function AiModerateControl({
  text,
  label = 'AI check request',
  disabled = false,
  hideNote = false,
  onNoteChange,
}: AiModerateControlProps) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  // Advisory note only. Never written back to the commission or order row.
  const [note, setNote] = useState('')

  function publishNote(next: string) {
    setNote(next)
    onNoteChange?.(next)
  }

  // Soft check. Success and soft-fail both become a note. JWT 401 clears session.
  async function onCheck() {
    const token = getJwtToken()
    if (!token) return
    const trimmed = text.trim()
    if (!trimmed) {
      publishNote('Nothing to check yet.')
      return
    }
    setBusy(true)
    publishNote('')
    try {
      // api.ts then gateway then AI moderate. Flagged means look again, not reject.
      const res = await aiModerate(token, trimmed)
      if (res.data.flagged) {
        publishNote(
          res.data.reason?.trim()
            ? res.data.reason.trim()
            : 'This request text may need a second look.',
        )
      } else {
        publishNote('No issues flagged for this request.')
      }
    } catch (err) {
      // Soft-fail the check into the note. Do not throw into the parent detail page.
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace('/unauthorized'),
        })
      ) {
        return
      }
      publishNote(
        err instanceof Error ? err.message : 'AI request check unavailable right now.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="ai-assist">
      <AiAssistButton
        busy={busy}
        busyLabel="AI checking…"
        disabled={disabled}
        onClick={() => void onCheck()}
      >
        {label}
      </AiAssistButton>
      {!hideNote && note ? (
        <div className="ai-assist__preview" role="status">
          <p className="ai-assist__title">AI check</p>
          <p className="ai-assist__lede">{note}</p>
        </div>
      ) : null}
    </div>
  )
}

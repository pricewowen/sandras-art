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
  // Customer-submitted text to check (description, vision, etc.).
  text: string
  label?: string
  // Parent can disable while a status PATCH is already busy.
  disabled?: boolean
}

export default function AiModerateControl({
  text,
  label = 'AI check customer message',
  disabled = false,
}: AiModerateControlProps) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  // Advisory note only. Never written back to the commission or order row.
  const [note, setNote] = useState('')

  // Soft check. Success and soft-fail both become a note. JWT 401 clears session.
  async function onCheck() {
    const token = getJwtToken()
    if (!token) return
    const trimmed = text.trim()
    if (!trimmed) {
      setNote('Nothing to check yet.')
      return
    }
    setBusy(true)
    setNote('')
    try {
      // api.ts then gateway then AI moderate. Flagged means look again, not reject.
      const res = await aiModerate(token, trimmed)
      if (res.data.flagged) {
        setNote(
          res.data.reason?.trim()
            ? `Soft flag: ${res.data.reason}`
            : 'Soft flag: this customer text may need a second look.',
        )
      } else {
        setNote('No issues flagged for this customer text.')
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
      setNote(err instanceof Error ? err.message : 'AI message check unavailable right now.')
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
      {note ? (
        <p className="admin-resource__muted" role="status">
          {note}
        </p>
      ) : null}
    </div>
  )
}

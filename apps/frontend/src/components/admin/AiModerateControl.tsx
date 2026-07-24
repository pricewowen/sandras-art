'use client'

// Soft AI content check for customer-submitted text only (advisory, never blocks).
import { useState } from 'react'

import { Button } from '@/components/ui/Button'
import { aiModerate } from '@/lib/api'
import { getJwtToken } from '@/lib/auth'

type AiModerateControlProps = {
  /** Customer-submitted text to check (description, vision, etc.). */
  text: string
  label?: string
  disabled?: boolean
}

export default function AiModerateControl({
  text,
  label = 'Check customer message',
  disabled = false,
}: AiModerateControlProps) {
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')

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
      setNote(err instanceof Error ? err.message : 'Message check unavailable right now.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="ai-assist">
      <Button
        type="button"
        variant="secondary"
        disabled={disabled || busy}
        onClick={() => void onCheck()}
      >
        {busy ? 'Checking…' : label}
      </Button>
      {note ? (
        <p className="admin-resource__muted" role="status">
          {note}
        </p>
      ) : null}
    </div>
  )
}

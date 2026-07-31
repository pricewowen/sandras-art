'use client'

// Tracks whether the user has typed or changed a field so submit/continue stays grayed out initially.
// Does not validate. Validation gates still run on Next or submit before any API call.
import { useCallback, useEffect, useState } from 'react'

// Optional resetKey resets started when the parent form identity or step changes.
export function useFormStarted(resetKey?: string | number) {
  // False until the first input event so primary actions stay disabled at open.
  const [started, setStarted] = useState(false)

  // When resetKey changes, treat the form as fresh and gray out submit again.
  useEffect(() => {
    setStarted(false)
  }, [resetKey])

  // Flip started true on first interaction. Stable callback for form onInput.
  const markStarted = useCallback(() => {
    setStarted(true)
  }, [])

  // Attach to form onInput equals markStarted. Covers typing, paste, select, and file picks.
  // Callers gate the primary button with started, then still run schema checks on submit.
  return { started, markStarted }
}

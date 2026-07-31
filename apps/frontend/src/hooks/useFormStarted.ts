'use client'

// Tracks whether the user has typed or changed a field so submit/continue stays grayed out initially.
// Does not validate. Validation gates still run on Next or submit before any API call.
import { useCallback, useState } from 'react'

// Optional stepKey scopes "started" per wizard step so Back does not clear prior interaction.
export function useFormStarted(stepKey?: string | number) {
  // Keys the user has already interacted with. Default key covers single-page forms.
  const [startedKeys, setStartedKeys] = useState(() => new Set<string | number>())

  // Wizard steps pass currentStep. Forms without steps share one "__default__" bucket.
  const resolvedKey = stepKey ?? '__default__'

  // Flip started true for this step/form on first interaction.
  // Call from field onChange handlers (not form onInput) so controlled selects keep the first pick.
  const markStarted = useCallback(() => {
    setStartedKeys((previous) => {
      // Already marked for this key. Skip so React does not schedule a useless update.
      if (previous.has(resolvedKey)) return previous
      // Copy then add. Mutating the previous Set would not trigger a re-render.
      const next = new Set(previous)
      next.add(resolvedKey)
      return next
    })
  }, [resolvedKey])

  // True only for the active step or the single-page default key.
  const started = startedKeys.has(resolvedKey)

  // Callers gate the primary button with started, then still run schema checks on submit.
  return { started, markStarted }
}

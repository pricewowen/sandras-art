'use client'

// Dev-only guard that suppresses expected offline network errors from the Next overlay.
// Soft-fail fetches in softFetch still reject. This only keeps the red overlay from firing on those.
// Mounted from root layout. Production builds still include the component but listeners are harmless.
import { isNetworkFailureMessage } from '@/lib/http/softFetch'
import { useEffect } from 'react'

/**
 * Next.js dev overlay still surfaces some network failures as runtime errors.
 * Swallow those expected startup and offline signals so the site can soft-fail quietly.
 */
export default function DevNetworkErrorGuard() {
  useEffect(() => {
    function onUnhandledRejection(event: PromiseRejectionEvent) {
      // Only swallow known network soft-fail messages from softFetch helpers.
      if (!isNetworkFailureMessage(event.reason)) return
      // Stop the rejection from bubbling into Next's error overlay.
      event.preventDefault()
      event.stopImmediatePropagation()
    }

    function onError(event: ErrorEvent) {
      // Same allowlist check for synchronous ErrorEvent messages.
      if (!isNetworkFailureMessage(event.error ?? event.message)) return
      event.preventDefault()
      event.stopImmediatePropagation()
    }

    // Capture phase runs before Next overlay listeners on the same events.
    window.addEventListener('unhandledrejection', onUnhandledRejection, true)
    window.addEventListener('error', onError, true)

    return () => {
      window.removeEventListener('unhandledrejection', onUnhandledRejection, true)
      window.removeEventListener('error', onError, true)
    }
  }, [])

  // No DOM node. Listeners alone do the work.
  return null
}

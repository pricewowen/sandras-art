'use client'

import { isNetworkFailureMessage } from '@/lib/http/softFetch'
import { useEffect } from 'react'

/**
 * Next.js dev overlay still surfaces some network failures as runtime errors.
 * Swallow those expected startup/offline signals so the site can soft-fail quietly.
 */
export default function DevNetworkErrorGuard() {
  useEffect(() => {
    function onUnhandledRejection(event: PromiseRejectionEvent) {
      if (!isNetworkFailureMessage(event.reason)) return
      event.preventDefault()
      event.stopImmediatePropagation()
    }

    function onError(event: ErrorEvent) {
      if (!isNetworkFailureMessage(event.error ?? event.message)) return
      event.preventDefault()
      event.stopImmediatePropagation()
    }

    // Capture phase so we run before Next's overlay listeners.
    window.addEventListener('unhandledrejection', onUnhandledRejection, true)
    window.addEventListener('error', onError, true)

    return () => {
      window.removeEventListener('unhandledrejection', onUnhandledRejection, true)
      window.removeEventListener('error', onError, true)
    }
  }, [])

  return null
}

'use client'

// Global error boundary for uncaught segment failures outside nested error.tsx files.
// No data fetch here. Only recovery actions: reset, home, or contact.
// Nested routes may ship their own error.tsx (shop, portfolio). This catches the rest.
// Client component so reset() and useEffect logging can run in the browser.
import Link from 'next/link'
import { useEffect } from 'react'

/**
 * App Router global error UI.
 * reset() retries the failed segment. Links offer home and contact escapes.
 */
export default function GlobalError({
  error,
  reset,
}: {
  // digest is Next's opaque server error id when the throw came from the server.
  error: Error & { digest?: string }
  // Provided by Next. Re-renders the failed segment without a full document reload.
  reset: () => void
}) {
  // Log the thrown error for local debugging without exposing details in the UI.
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <section className="section-gap">
      <div className="container-page">
        {/* role=alert so assistive tech announces the failure state. */}
        <div className="page-intro" role="alert">
          <p className="subheading">Something went wrong</p>
          <h1 className="page-intro__title font-display">This page did not load</h1>
          <p className="page-intro__lede">
            Try again in a moment. If it keeps happening, contact Sandra.
          </p>
          {/* Recovery actions reuse browse-empty pill styling for consistency. */}
          <div className="browse-empty__actions">
            {/* reset() re-renders the failed segment without a full document reload. */}
            <button type="button" onClick={reset} className="browse-empty__action">
              Try again
            </button>
            <Link href="/" className="browse-empty__action">
              Back to home
            </Link>
            <Link href="/contact" className="browse-empty__action">
              Contact Sandra
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

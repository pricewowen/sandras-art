'use client'

import Link from 'next/link'
import { useEffect } from 'react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  // reset() re-renders the failed segment without a full document reload.
  return (
    <section className="section-gap">
      <div className="container-page">
        <div className="page-intro" role="alert">
          <p className="subheading">Something went wrong</p>
          <h1 className="page-intro__title font-display">This page did not load</h1>
          <p className="page-intro__lede">
            Please try again. If the problem continues, contact us and we will
            help.
          </p>
          <div className="browse-empty__actions">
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

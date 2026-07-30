'use client'

// Segment error boundary for /portfolio. Must be a Client Component for reset and console.error.
// Covers hard failures outside soft-fail catalog loads (for example a thrown RSC error).
// Soft-fail empty catalogs stay in BrowseGallery. This boundary is for unexpected throws only.
import { useEffect } from 'react'

import Link from 'next/link'

export default function PortfolioError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  // Re-render the segment so loadBrowseSeed can run again for the current URL.
  reset: () => void
}) {
  useEffect(() => {
    // Keep the digest in the console for ops. Do not surface stack details in the UI.
    console.error(error)
  }, [error])

  return (
    <section className="section-gap">
      <div className="container-page">
        <div className="page-intro" role="alert">
          <p className="subheading">Portfolio</p>
          <h1 className="page-intro__title font-display">Something went wrong</h1>
          <p className="page-intro__lede">
            The portfolio page could not load. Try again in a moment.
          </p>
          <div className="browse-empty__actions">
            <button type="button" className="browse-empty__action" onClick={reset}>
              Try again
            </button>
            <Link href="/" className="browse-empty__action">
              Home
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

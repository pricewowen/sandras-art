import Link from 'next/link'
import type { Metadata } from 'next'

// Document title when App Router cannot match a route.
// No data fetch and no BFF call. Static recovery links only.
export const metadata: Metadata = {
  title: 'Page not found',
}

/**
 * App Router 404 page.
 * No data fetch. Offers recovery links back to home, shop, and contact.
 */
export default function NotFound() {
  return (
    <section className="section-gap">
      <div className="container-page">
        <div className="page-intro">
          <p className="subheading">Missing page</p>
          <h1 className="page-intro__title font-display">We can&apos;t find that page</h1>
          <p className="page-intro__lede">
            The link may be outdated or the page may have moved. Try one of these links.
          </p>
          {/* Recovery links reuse browse-empty action styling */}
          <div className="browse-empty__actions">
            <Link href="/" className="browse-empty__action">
              Back to home
            </Link>
            <Link href="/shop" className="browse-empty__action">
              Browse the shop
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

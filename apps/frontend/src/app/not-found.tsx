import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Page not found',
}

export default function NotFound() {
  return (
    <section className="section-gap">
      <div className="container-page">
        <div className="page-intro">
          <p className="subheading">Missing page</p>
          <h1 className="page-intro__title font-display">We can&apos;t find that page</h1>
          <p className="page-intro__lede">
            The link may be wrong, or the page may have moved. Use the options
            below to keep browsing.
          </p>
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

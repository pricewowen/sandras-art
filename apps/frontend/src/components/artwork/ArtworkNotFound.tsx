import Link from 'next/link'

// Props for the shared artwork not-found empty state.
interface ArtworkNotFoundProps {
  // Page headline, e.g. Piece not found or staff commerce block title.
  title: string
  // Supporting copy explaining why the page is empty.
  message: string
  // Primary escape hatch, usually /shop, /portfolio, or /admin/dashboard.
  backHref: string
  backLabel: string
  /** Defaults to Contact Sandra when omitted. */
  secondaryHref?: string
  secondaryLabel?: string
}

// Reusable empty state when an artwork fetch fails or the id is missing.
// Used on shop purchase, browse detail soft-fail, nested not-found, and StaffCommerceGate.
// Callers pass backHref so shop vs portfolio escape hatches stay correct.
export default function ArtworkNotFound({
  title,
  message,
  backHref,
  backLabel,
  secondaryHref = '/contact',
  secondaryLabel = 'Contact Sandra',
}: ArtworkNotFoundProps) {
  return (
    <section className="section-gap">
      <div className="container-page">
        {/* role="alert" announces the error to screen readers. */}
        <div className="page-intro" role="alert">
          <p className="subheading">Unavailable</p>
          <h1 className="page-intro__title font-display">{title}</h1>
          <p className="page-intro__lede">{message}</p>
          <div className="browse-empty__actions">
            {/* Primary escape hatch back to shop, portfolio, or admin desk. */}
            <Link href={backHref} className="browse-empty__action">
              {backLabel}
            </Link>
            {/* Secondary path defaults to Contact. Staff gates pass shop or commission. */}
            <Link href={secondaryHref} className="browse-empty__action">
              {secondaryLabel}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

import Link from 'next/link'

// Props for the shared artwork not-found empty state.
interface ArtworkNotFoundProps {
  title: string
  message: string
  backHref: string
  backLabel: string
  /** Defaults to Contact Sandra when omitted. */
  secondaryHref?: string
  secondaryLabel?: string
}

// Reusable empty state when an artwork fetch fails or the id is missing.
// Used on shop purchase and browse detail flows with caller-specific copy.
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
            {/* Primary escape hatch back to shop or portfolio list. */}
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

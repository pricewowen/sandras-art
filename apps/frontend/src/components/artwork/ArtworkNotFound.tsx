import Link from 'next/link'

interface ArtworkNotFoundProps {
  title: string
  message: string
  backHref: string
  backLabel: string
}

export default function ArtworkNotFound({
  title,
  message,
  backHref,
  backLabel,
}: ArtworkNotFoundProps) {
  return (
    <section className="section-gap">
      <div className="container-page">
        <div className="page-intro" role="alert">
          <p className="subheading">Unavailable</p>
          <h1 className="page-intro__title font-display">{title}</h1>
          <p className="page-intro__lede">{message}</p>
          <div className="browse-empty__actions">
            <Link href={backHref} className="browse-empty__action">
              {backLabel}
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

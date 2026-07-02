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
          <h1 className="font-display text-3xl">{title}</h1>
          <p className="mt-4 text-base">{message}</p>
          <Link
            href={backHref}
            className="mt-6 inline-flex min-h-[44px] items-center font-semibold underline underline-offset-2"
          >
            {backLabel}
          </Link>
        </div>
      </div>
    </section>
  )
}

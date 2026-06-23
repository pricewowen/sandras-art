import Image from 'next/image'
import Link from 'next/link'
import { ButtonLink } from '@/components/ui/Button'
import { getArtworkById } from '@/lib/data/artworks'

interface ArtworkDetailPageProps {
  params: { id: string }
}

export default function ArtworkDetailPage({ params }: ArtworkDetailPageProps) {
  const artwork = getArtworkById(params.id)

  if (!artwork) {
    return (
      <section className="section-gap">
        <div className="container-page">
          <div className="page-intro">
            <h1 className="font-display text-3xl">Artwork not found</h1>
            <p className="mt-4 text-base">
              This piece may have been removed or the link is incorrect.
            </p>
            <Link
              href="/portfolio"
              className="mt-6 inline-flex min-h-[44px] items-center font-semibold underline underline-offset-2"
            >
              Back to Portfolio
            </Link>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="section-gap">
      <div className="container-page">
        <div className="flex lg:justify-end">
          <Link
            href="/portfolio"
            className="inline-flex min-h-[44px] items-center text-sm font-medium underline underline-offset-2"
          >
            ← Back to Portfolio
          </Link>
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative aspect-[4/5] overflow-hidden rounded-md">
            <Image
              src={artwork.image}
              alt={`${artwork.title}, ${artwork.medium}`}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>

          <div className="lg:text-right">
            <div className="flex flex-wrap items-center gap-3 lg:justify-end">
              <h1 className="font-display text-4xl">{artwork.title}</h1>
              {artwork.status === 'Sold' && (
                <span className="rounded-md border border-border px-3 py-1 text-sm font-semibold">
                  Sold
                </span>
              )}
            </div>
            <p className="mt-4 text-base text-black/70">Past studio work</p>

            <dl className="mt-8 space-y-4">
              <div>
                <dt className="text-sm font-semibold uppercase tracking-wide">Dimensions</dt>
                <dd className="mt-1 text-base">{artwork.dimensions}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold uppercase tracking-wide">Medium</dt>
                <dd className="mt-1 text-base">{artwork.medium}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold uppercase tracking-wide">Category</dt>
                <dd className="mt-1 text-base">{artwork.category}</dd>
              </div>
            </dl>

            <p className="mt-8 text-base leading-relaxed lg:ml-auto lg:max-w-prose">
              {artwork.description}
            </p>

            {artwork.status === 'Available' ? (
              <div className="mt-10 flex flex-col gap-3 sm:flex-row lg:justify-end">
                <ButtonLink href={`/shop/${artwork.id}`} className="w-full sm:w-auto">
                  View in shop
                </ButtonLink>
                <ButtonLink href="/commission" variant="secondary" className="w-full sm:w-auto">
                  Request something similar
                </ButtonLink>
              </div>
            ) : (
              <ButtonLink href="/commission" className="mt-10 w-full lg:ml-auto lg:w-auto">
                Request something similar
              </ButtonLink>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

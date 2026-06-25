import Link from 'next/link'
import ArtworkImageGallery from '@/components/artwork/ArtworkImageGallery'
import { ButtonLink } from '@/components/ui/Button'
import { formatPrice } from '@/lib/formatPrice'
import type { Artwork } from '@/types/artwork'

interface ArtworkDetailViewProps {
  artwork: Artwork
  variant: 'portfolio' | 'shop'
}

export default function ArtworkDetailView({ artwork, variant }: ArtworkDetailViewProps) {
  const backHref = variant === 'shop' ? '/shop' : '/portfolio'
  const backLabel = variant === 'shop' ? '← Back to Shop' : '← Back to Portfolio'
  const imageAlt = `${artwork.title}, ${artwork.medium}`

  return (
    <section className="section-gap">
      <div className="container-page">
        <div className="flex lg:justify-end">
          <Link
            href={backHref}
            className="inline-flex min-h-[44px] items-center text-sm font-medium underline underline-offset-2"
          >
            {backLabel}
          </Link>
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <ArtworkImageGallery images={artwork.images} alt={imageAlt} />

          <div className="lg:text-right">
            <div className="flex flex-wrap items-center gap-3 lg:justify-end">
              <h1 className="font-display text-4xl">{artwork.title}</h1>
              {variant === 'portfolio' && artwork.status === 'Sold' ? (
                <span className="rounded-md border border-border px-3 py-1 text-sm font-semibold">
                  Sold
                </span>
              ) : null}
              {variant === 'shop' && artwork.status === 'Sold' ? (
                <span className="rounded-md border border-border px-3 py-1 text-sm font-semibold">
                  Sold out
                </span>
              ) : null}
            </div>

            {variant === 'shop' ? (
              <p className="mt-4 font-display text-2xl">{formatPrice(artwork.price)}</p>
            ) : (
              <p className="mt-4 text-base text-black/70">Past studio work</p>
            )}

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

            {artwork.description ? (
              <p className="mt-8 text-base leading-relaxed lg:ml-auto lg:max-w-prose">
                {artwork.description}
              </p>
            ) : null}

            {variant === 'portfolio' ? (
              <div className="mt-10 flex flex-col gap-3 sm:flex-row lg:justify-end">
                <ButtonLink href="/shop" className="w-full sm:w-auto">
                  Browse shop
                </ButtonLink>
                <ButtonLink href="/commission" variant="secondary" className="w-full sm:w-auto">
                  Request something similar
                </ButtonLink>
              </div>
            ) : (
              <div className="mt-10 flex flex-col gap-3 sm:flex-row lg:justify-end">
                <ButtonLink href="/contact" className="w-full sm:w-auto">
                  Contact to purchase
                </ButtonLink>
                <ButtonLink href="/commission" variant="secondary" className="w-full sm:w-auto">
                  Request something custom
                </ButtonLink>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

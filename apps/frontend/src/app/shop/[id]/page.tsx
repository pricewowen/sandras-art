import Image from 'next/image'
import Link from 'next/link'
import { ButtonLink } from '@/components/ui/Button'
import { formatPrice, getArtworkById } from '@/lib/data/artworks'

interface ShopDetailPageProps {
  params: { id: string }
}

export default function ShopDetailPage({ params }: ShopDetailPageProps) {
  const artwork = getArtworkById(params.id)

  if (!artwork || artwork.status !== 'Available') {
    return (
      <section className="section-gap">
        <div className="container-page">
          <div className="page-intro">
            <h1 className="font-display text-3xl">Piece not available</h1>
            <p className="mt-4 text-base">
              This item may have sold or the link is incorrect.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex min-h-[44px] items-center font-semibold underline underline-offset-2"
            >
              Back to Shop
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
            href="/shop"
            className="inline-flex min-h-[44px] items-center text-sm font-medium underline underline-offset-2"
          >
            ← Back to Shop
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
            <h1 className="font-display text-4xl">{artwork.title}</h1>
            <p className="mt-4 font-display text-2xl">{formatPrice(artwork.price)}</p>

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

            <div className="mt-10 flex flex-col gap-3 sm:flex-row lg:justify-end">
              <ButtonLink href="/contact" className="w-full sm:w-auto">
                Contact to purchase
              </ButtonLink>
              <ButtonLink href="/commission" variant="secondary" className="w-full sm:w-auto">
                Request something custom
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

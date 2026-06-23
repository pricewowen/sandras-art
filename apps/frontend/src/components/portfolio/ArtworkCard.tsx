import Image from 'next/image'
import Link from 'next/link'
import MediaHoverExplore from '@/components/ui/MediaHoverExplore'
import { formatPrice } from '@/lib/data/artworks'
import type { Artwork } from '@/types/artwork'

interface ArtworkCardProps {
  artwork: Artwork
  variant?: 'default' | 'grid-product'
  detailPath?: string
  hoverLabel?: string
}

export default function ArtworkCard({
  artwork,
  variant = 'default',
  detailPath = '/portfolio',
  hoverLabel,
}: ArtworkCardProps) {
  const href = `${detailPath}/${artwork.id}`
  const resolvedHoverLabel =
    hoverLabel ?? (detailPath.startsWith('/shop') ? 'View Piece' : 'View Work')

  if (variant === 'grid-product') {
    const isSold = artwork.status === 'Sold'

    return (
      <Link
        href={href}
        className={`grid-product block${isSold ? ' grid-product--sold' : ''}`}
      >
        <div className="grid-product__content">
            <div className="grid-product__image-wrap media-hover">
            {isSold ? (
              <span className="grid-product__tag grid-product__tag--sold-out">Sold out</span>
            ) : null}
            <div className="relative aspect-square">
              <Image
                src={artwork.image}
                alt={`${artwork.title}, ${artwork.medium}`}
                fill
                className="grid-product__image object-cover"
                sizes="(min-width: 769px) 25vw, 50vw"
              />
            </div>
            {!isSold ? <MediaHoverExplore label={resolvedHoverLabel} /> : null}
          </div>
          <div className="grid-product__meta">
            <span className="grid-product__title font-display">{artwork.title}</span>
            <span className="grid-product__price">
              {isSold ? 'Sold out' : formatPrice(artwork.price)}
            </span>
          </div>
        </div>
      </Link>
    )
  }

  return (
    <Link
      href={href}
      className="group card-border block overflow-hidden transition-shadow hover:shadow-md focus-visible:shadow-md"
    >
      <div className="media-hover relative aspect-square">
        <Image
          src={artwork.image}
          alt={`${artwork.title}, ${artwork.medium}`}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />
        <MediaHoverExplore label={resolvedHoverLabel} />
      </div>
      <div className="p-4 text-center">
        <h3 className="font-display text-lg font-semibold">{artwork.title}</h3>
        <p className="mt-1 text-sm">{artwork.dimensions}</p>
      </div>
    </Link>
  )
}

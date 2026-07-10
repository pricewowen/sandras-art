import Image from 'next/image'
import Link from 'next/link'
import ArtworkListingMeta from '@/components/artwork/ArtworkListingMeta'
import MediaHoverExplore from '@/components/ui/MediaHoverExplore'
import { formatCreatedDate } from '@/lib/browse/browseQuery'
import { formatPrice } from '@/lib/formatPrice'
import type { Artwork } from '@/types/artwork'

interface ArtworkCardProps {
  artwork: Artwork
  detailPath?: string
  hoverLabel?: string
}

function isLocalImage(src: string) {
  return src.startsWith('/')
}

export default function ArtworkCard({ artwork, detailPath, hoverLabel }: ArtworkCardProps) {
  const isShopListing = artwork.listingType === 'shop'
  const resolvedDetailPath = detailPath ?? (isShopListing ? '/shop' : '/portfolio')
  const href = `${resolvedDetailPath}/${artwork.id}`
  const resolvedHoverLabel = hoverLabel ?? (isShopListing ? 'View Piece' : 'View Work')
  const imageSrc = artwork.image
  const isSold = isShopListing && artwork.status === 'Sold'

  return (
    <Link
      href={href}
      className={`grid-product block${isSold ? ' grid-product--sold' : ''}${
        isShopListing ? ' grid-product--shop' : ' grid-product--portfolio'
      }`}
    >
      <div className="grid-product__content">
        <div className="grid-product__image-wrap media-hover">
          {isSold ? (
            <span className="grid-product__tag grid-product__tag--sold-out">Sold out</span>
          ) : null}
          <div className="relative aspect-square">
            <Image
              src={imageSrc}
              alt={`${artwork.title}, ${artwork.medium}`}
              fill
              className="grid-product__image object-cover"
              sizes="(min-width: 1100px) 28vw, (min-width: 769px) 40vw, 50vw"
              unoptimized={isLocalImage(imageSrc)}
            />
          </div>
          {!isSold ? <MediaHoverExplore label={resolvedHoverLabel} /> : null}
        </div>
        {isShopListing ? (
          <ArtworkListingMeta
            className="grid-product__meta"
            listing="shop"
            title={artwork.title}
            medium={artwork.medium}
            dimensions={artwork.dimensions}
            category={artwork.category}
            priceLabel={isSold ? 'Sold out' : formatPrice(artwork.price)}
            sold={isSold}
          />
        ) : (
          <ArtworkListingMeta
            className="grid-product__meta"
            listing="portfolio"
            title={artwork.title}
            medium={artwork.medium}
            dimensions={artwork.dimensions}
            dateLabel={formatCreatedDate(artwork.listedAt)}
            category={artwork.category}
            priceLabel={formatPrice(artwork.price)}
          />
        )}
      </div>
    </Link>
  )
}

import Link from 'next/link'
import ArtworkListingMeta from '@/components/artwork/ArtworkListingMeta'
import ImageWithFallback from '@/components/ui/ImageWithFallback'
import MediaHoverExplore from '@/components/ui/MediaHoverExplore'
import { formatCreatedDate } from '@/lib/browse/browseQuery'
import { formatPrice } from '@/lib/formatPrice'
import type { Artwork, ArtworkListing } from '@/types/artwork'

type AdminArtworkCardProps = {
  artwork: Artwork
  listing: ArtworkListing
}

export default function AdminArtworkCard({ artwork, listing }: AdminArtworkCardProps) {
  const isShop = listing === 'shop'
  const isSold = isShop && artwork.status === 'Sold'
  const editHref = `/admin/artworks/${artwork.id}/edit?listing=${listing}`
  const hoverLabel = isShop ? 'Edit listing' : 'Edit work'

  return (
    <Link
      href={editHref}
      className={`admin-grid-product grid-product block${isSold ? ' admin-grid-product--sold grid-product--sold' : ''}`}
    >
      <div className="grid-product__content">
        <div className="admin-grid-product__media grid-product__image-wrap media-hover">
          <div className="relative aspect-square">
            <ImageWithFallback
              src={artwork.image}
              alt={`${artwork.title}, ${artwork.medium}`}
              fill
              className="admin-grid-product__image grid-product__image object-cover"
              sizes="(min-width: 1100px) 22vw, (min-width: 769px) 30vw, 50vw"
            />
          </div>
          <MediaHoverExplore label={hoverLabel} />
        </div>

        {isShop ? (
          <ArtworkListingMeta
            className="admin-grid-product__meta grid-product__meta"
            listing="shop"
            title={artwork.title}
            medium={artwork.medium}
            dimensions={artwork.dimensions}
            category={artwork.category}
            priceLabel={formatPrice(artwork.price)}
            sold={isSold}
          />
        ) : (
          <ArtworkListingMeta
            className="admin-grid-product__meta grid-product__meta"
            listing="portfolio"
            title={artwork.title}
            medium={artwork.medium}
            dimensions={artwork.dimensions}
            dateLabel={formatCreatedDate(artwork.listedAt)}
            category={artwork.category}
          />
        )}
      </div>
    </Link>
  )
}

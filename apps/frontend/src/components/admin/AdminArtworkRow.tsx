import Link from 'next/link'
import ImageWithFallback from '@/components/ui/ImageWithFallback'
import { formatCreatedDate } from '@/lib/browse/browseQuery'
import { formatPrice } from '@/lib/formatPrice'
import type { Artwork, ArtworkListing } from '@/types/artwork'

type AdminArtworkRowProps = {
  artwork: Artwork
  listing: ArtworkListing
}

/** Same arrow as MediaHoverExplore / catalog “open” affordance. */
function OpenArrowIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="admin-portfolio-row__icon"
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  )
}

export default function AdminArtworkRow({ artwork, listing }: AdminArtworkRowProps) {
  const isShop = listing === 'shop'
  const isSold = isShop && artwork.status === 'Sold'
  const editHref = `/admin/artworks/${artwork.id}/edit?listing=${listing}`
  const actionLabel = isShop ? 'Edit listing' : 'Edit work'

  const secondary = [artwork.medium, artwork.dimensions, artwork.category]
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value))
    .join(' · ')

  return (
    <Link
      href={editHref}
      className={`admin-portfolio-row${isSold ? ' admin-portfolio-row--sold' : ''}`}
      aria-label={`${actionLabel}: ${artwork.title}`}
    >
      <div className="admin-portfolio-row__thumb-wrap">
        <ImageWithFallback
          src={artwork.image}
          alt=""
          width={80}
          height={80}
          className="admin-portfolio-row__thumb"
        />
      </div>

      <div className="admin-portfolio-row__meta">
        <div>
          <p className="admin-portfolio-row__title font-display">{artwork.title}</p>
          {secondary ? <p className="admin-portfolio-row__detail">{secondary}</p> : null}
        </div>
        {isShop ? (
          <p className="admin-portfolio-row__detail admin-portfolio-row__price">
            {isSold ? 'Sold' : formatPrice(artwork.price)}
          </p>
        ) : (
          <p className="admin-portfolio-row__detail">
            {formatCreatedDate(artwork.listedAt) || 'Date unknown'}
          </p>
        )}
      </div>

      <div className="admin-portfolio-row__actions">
        {isShop ? (
          <span
            className={`admin-status-badge ${
              isSold ? 'admin-status-badge--sold' : 'admin-status-badge--available'
            }`}
          >
            {isSold ? 'Sold' : 'Available'}
          </span>
        ) : null}
        <span className="admin-portfolio-row__edit" aria-hidden>
          <OpenArrowIcon />
        </span>
      </div>
    </Link>
  )
}

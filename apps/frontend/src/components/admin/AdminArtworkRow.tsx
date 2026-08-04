'use client'

// One artwork row in the admin shop or portfolio catalog list.
// Shop rows show CAD price and Listed or Sold pip. Portfolio rows show relative listed day.
// Click goes to the multipart edit form. listing query keeps shop vs portfolio context.
// Parent AdminCatalogGallery already loaded rows through the BFF session browse hook.
import { AdminStatusBadge } from '@/components/admin/AdminStatusBadge'
import AdminRowOpenArrow from '@/components/admin/AdminRowOpenArrow'
import ImageWithFallback from '@/components/ui/ImageWithFallback'
import { formatPrice } from '@/lib/format'
import { formatRelativeDay } from '@/lib/format'
import { joinTaxonomyLabels } from '@/lib/taxonomy'
import type { UiArtwork } from '@/types/artwork'
import type { ArtworkListing } from '@/types'
import Link from 'next/link'

type AdminArtworkRowProps = {
  artwork: UiArtwork
  listing: ArtworkListing
}

export default function AdminArtworkRow({ artwork, listing }: AdminArtworkRowProps) {
  const isShop = listing === 'shop'
  // Gateway Sold status becomes muted row styling plus complete pip.
  const isSold = isShop && artwork.status === 'Sold'
  // Edit route carries listing query so form knows shop vs portfolio context.
  const editHref = `/admin/artworks/${artwork.id}/edit?listing=${listing}`
  const actionLabel = isShop ? 'Edit listing' : 'Edit work'

  // Materials, dimensions, and category join into the secondary detail line.
  const secondary = [
    joinTaxonomyLabels(artwork.materials),
    artwork.dimensions,
    artwork.category,
  ]
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value))
    .join(' · ')

  return (
    // Whole row is a link into multipart edit form for this artwork id.
    <Link
      href={editHref}
      className={`admin-desk-row${isSold ? ' admin-desk-row--sold' : ''}`}
      aria-label={`${actionLabel}: ${artwork.title}`}
    >
      <div className="admin-desk-row__thumb-wrap">
        <ImageWithFallback
          src={artwork.image}
          alt=""
          fill
          className="admin-desk-row__thumb object-cover"
          sizes="80px"
        />
      </div>

      <div className="admin-desk-row__meta">
        <div>
          <p className="admin-desk-row__title font-display">{artwork.title}</p>
          {secondary ? <p className="admin-desk-row__detail">{secondary}</p> : null}
        </div>
        {isShop ? (
          // CAD total from artwork.price for shop catalog rows.
          <p className="admin-desk-row__detail admin-desk-row__price">
            {formatPrice(artwork.price)}
          </p>
        ) : (
          <p className="admin-desk-row__detail admin-desk-row__aside">
            {formatRelativeDay(artwork.listedAt)}
          </p>
        )}
      </div>

      <div className="admin-desk-row__actions">
        {isShop ? (
          // Sold shop listings get muted row styling and complete pip.
          <AdminStatusBadge
            label={isSold ? 'Sold' : 'Listed'}
            pip={isSold ? 'complete' : 'incomplete'}
          />
        ) : null}
        <AdminRowOpenArrow />
      </div>
    </Link>
  )
}

'use client'

import DeleteArtworkControl from '@/components/admin/DeleteArtworkControl'
import { AdminStatusBadge } from '@/components/admin/AdminStatusBadge'
import AdminRowOpenArrow from '@/components/admin/AdminRowOpenArrow'
import ImageWithFallback from '@/components/ui/ImageWithFallback'
import { adminCatalogPath } from '@/lib/adminCatalogPath'
import { formatPrice } from '@/lib/formatPrice'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import type { Artwork, ArtworkListing } from '@/types/artwork'
import Link from 'next/link'

type AdminArtworkRowProps = {
  artwork: Artwork
  listing: ArtworkListing
}

export default function AdminArtworkRow({ artwork, listing }: AdminArtworkRowProps) {
  const isShop = listing === 'shop'
  const isSold = isShop && artwork.status === 'Sold'
  const editHref = `/admin/artworks/${artwork.id}/edit?listing=${listing}`
  const actionLabel = isShop ? 'Edit listing' : 'Edit work'
  const catalogHref = adminCatalogPath(listing)

  const secondary = [artwork.medium, artwork.dimensions, artwork.category]
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value))
    .join(' · ')

  return (
    <div className={`admin-desk-row admin-desk-row--split${isSold ? ' admin-desk-row--sold' : ''}`}>
      <Link
        href={editHref}
        className="admin-desk-row__main"
        aria-label={`${actionLabel}: ${artwork.title}`}
      >
        <div className="admin-desk-row__thumb-wrap">
          <ImageWithFallback
            src={artwork.image}
            alt=""
            width={80}
            height={80}
            className="admin-desk-row__thumb"
          />
        </div>

        <div className="admin-desk-row__meta">
          <div>
            <p className="admin-desk-row__title font-display">{artwork.title}</p>
            {secondary ? <p className="admin-desk-row__detail">{secondary}</p> : null}
          </div>
          {isShop ? (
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
            <AdminStatusBadge
              label={isSold ? 'Sold' : 'Listed'}
              pip={isSold ? 'complete' : 'incomplete'}
            />
          ) : null}
          <AdminRowOpenArrow />
        </div>
      </Link>

      <DeleteArtworkControl
        artworkId={String(artwork.id)}
        artworkTitle={artwork.title}
        listing={listing}
        redirectHref={catalogHref}
      >
        {({ openConfirm, deleting, disabled }) => (
          <button
            type="button"
            className="admin-desk-row__delete field-control"
            disabled={disabled}
            aria-label={`${isShop ? 'Delete listing' : 'Delete work'}: ${artwork.title}`}
            onClick={(event) => {
              event.preventDefault()
              event.stopPropagation()
              openConfirm()
            }}
          >
            {deleting ? '…' : 'Delete'}
          </button>
        )}
      </DeleteArtworkControl>
    </div>
  )
}

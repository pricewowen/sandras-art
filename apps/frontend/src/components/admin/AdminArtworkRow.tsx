'use client'

import { AdminStatusBadge } from '@/components/admin/AdminStatusBadge'
import AdminRowOpenArrow from '@/components/admin/AdminRowOpenArrow'
import ImageWithFallback from '@/components/ui/ImageWithFallback'
import { formatPrice } from '@/lib/formatPrice'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import type { Artwork } from '@/types/artwork'
import type { ArtworkListing } from '@/types'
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

  const secondary = [artwork.medium, artwork.dimensions, artwork.category]
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value))
    .join(' · ')

  return (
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
  )
}

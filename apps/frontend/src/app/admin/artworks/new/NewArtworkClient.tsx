'use client'

import ArtworkForm from '@/components/admin/ArtworkForm'
import { adminCatalogPath } from '@/lib/adminCatalogPath'
import { emptyArtworkForm } from '@/lib/validation/artwork'
import type { ArtworkListing } from '@/types'
import { useSearchParams } from 'next/navigation'

function resolveListing(raw: string | null): ArtworkListing {
  return raw === 'shop' ? 'shop' : 'portfolio'
}

function backHref(listing: ArtworkListing): string {
  return adminCatalogPath(listing)
}

function pageTitle(listing: ArtworkListing): string {
  return listing === 'shop' ? 'Add a listing' : 'Add a work'
}

export default function NewArtworkPage() {
  const searchParams = useSearchParams()
  // ?listing=shop|portfolio picks empty form defaults and the cancel path.
  const listing = resolveListing(searchParams.get('listing'))
  const cancelHref = backHref(listing)

  return (
    <div className="artwork-editor-page">
      <header className="page-intro">
        <p className="subheading">Studio desk</p>
        <h1 className="page-intro__title font-display">{pageTitle(listing)}</h1>
        <p className="page-intro__lede">
          {listing === 'shop'
            ? 'Add a few short fields to get this piece into your shop.'
            : 'Add a few short fields to add this piece to your portfolio.'}
        </p>
      </header>

      <ArtworkForm
        mode="create"
        listing={listing}
        initialValues={emptyArtworkForm(listing)}
        cancelHref={cancelHref}
      />
    </div>
  )
}

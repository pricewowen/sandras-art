'use client'

import ArtworkForm from '@/components/admin/ArtworkForm'
import { adminCatalogPath } from '@/lib/adminCatalogPath'
import { getArtworkById } from '@/lib/api'
import { mapArtworkToFormValues } from '@/lib/mappers/artworkForm'
import type { Artwork, ArtworkListing } from '@/types'
import { useParams, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

function resolveListing(raw: string | null, artwork?: Artwork | null): ArtworkListing {
  // Prefer the artwork's real listing type so ?listing= cannot convert shop ↔ portfolio on save.
  if (artwork?.listingType === 'shop' || artwork?.listingType === 'portfolio') {
    return artwork.listingType
  }
  if (raw === 'shop' || raw === 'portfolio') return raw
  return 'portfolio'
}

function backHref(listing: ArtworkListing): string {
  return adminCatalogPath(listing)
}

function pageKind(listing: ArtworkListing): string {
  return listing === 'shop' ? 'listing' : 'work'
}

export default function EditArtworkClient() {
  const params = useParams<{ id: string }>()
  const searchParams = useSearchParams()
  const id = params.id

  const [artwork, setArtwork] = useState<Artwork | null | undefined>(undefined)
  const [loadError, setLoadError] = useState<string | undefined>()

  useEffect(() => {
    let cancelled = false
    setArtwork(undefined)
    setLoadError(undefined)

    // Route id loads the artwork then maps into form values below.
    getArtworkById(id)
      .then((data) => {
        if (!cancelled) setArtwork(data)
      })
      .catch(() => {
        if (!cancelled) {
          setArtwork(null)
          setLoadError('This artwork did not load. Try again.')
        }
      })

    return () => {
      cancelled = true
    }
  }, [id])

  const listingHint = searchParams.get('listing')
  const listing = resolveListing(listingHint, artwork)
  const cancelHref = backHref(listing)

  if (artwork === undefined) {
    return (
      <div className="artwork-editor-page">
        <header className="page-intro">
          <p className="subheading">Studio desk</p>
          <h1 className="page-intro__title font-display">Edit {pageKind(listing)}</h1>
          <p className="page-intro__lede">Loading…</p>
        </header>
      </div>
    )
  }

  if (!artwork) {
    return (
      <div className="artwork-editor-page">
        <header className="page-intro">
          <p className="subheading">Studio desk</p>
          <h1 className="page-intro__title font-display">Edit {pageKind(listing)}</h1>
          <p className="page-intro__lede">{loadError ?? 'Artwork not found.'}</p>
        </header>
      </div>
    )
  }

  const initialValues = mapArtworkToFormValues(artwork, listing)

  // key remounts the form when switching listing context for the same id.
  return (
    <div className="artwork-editor-page">
      <header className="page-intro">
        <p className="subheading">Studio desk</p>
        <h1 className="page-intro__title font-display">Edit {pageKind(listing)}</h1>
        <p className="page-intro__lede">
          {listing === 'shop'
            ? 'Update details and photos for this listing.'
            : 'Update details and photos for this work.'}
        </p>
      </header>

      <ArtworkForm
        key={`${artwork.id}-${listing}`}
        mode="edit"
        listing={listing}
        initialValues={initialValues}
        initialArtwork={artwork}
        artworkId={String(artwork.id)}
        cancelHref={cancelHref}
      />
    </div>
  )
}

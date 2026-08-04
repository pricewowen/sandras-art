'use client'

// Client shell for the admin artwork edit page.
// Loads the record by route id then maps it into the multipart ArtworkForm.
// Data hop: getArtworkById via /api/v1 BFF then mapArtworkToFormValues then updateArtwork on save.
// Root AuthGate already required ADMIN. Public GET soft-fails empty. Save still needs the JWT.
import Link from 'next/link'
import ArtworkForm from '@/components/admin/ArtworkForm'
import { AdminFormPageSkeleton } from '@/components/admin/AdminDeskSkeletons'
import { adminCatalogPath } from '@/lib/admin'
import { getArtworkById } from '@/lib/api'
import { mapArtworkToFormValues } from '@/lib/mappers/artworkForm'
import type { ApiArtwork, ArtworkListing } from '@/types'
import { useParams, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

// Resolve shop vs portfolio context for labels, cancel link, and form defaults.
function resolveListing(raw: string | null, artwork?: ApiArtwork | null): ArtworkListing {
  // Prefer artwork listingType so query param cannot flip shop and portfolio on save.
  if (artwork?.listingType === 'shop' || artwork?.listingType === 'portfolio') {
    return artwork.listingType
  }
  // Fall back to query hint when artwork is not loaded yet.
  if (raw === 'shop' || raw === 'portfolio') return raw
  // Default to portfolio when neither source is available.
  return 'portfolio'
}

// Human label for page title: shop listings vs portfolio works.
function pageKind(listing: ArtworkListing): string {
  return listing === 'shop' ? 'listing' : 'work'
}

function catalogBackLabel(listing: ArtworkListing): string {
  return listing === 'shop' ? 'Back to listings' : 'Back to works'
}

export default function EditArtworkClient() {
  const params = useParams<{ id: string }>()
  const searchParams = useSearchParams()
  const id = params.id

  // undefined = loading, null = not found or fetch error, ApiArtwork = ready.
  const [artwork, setArtwork] = useState<ApiArtwork | null | undefined>(undefined)
  const [loadError, setLoadError] = useState<string | undefined>()

  // Fetch artwork whenever the route id changes.
  useEffect(() => {
    let cancelled = false
    setArtwork(undefined)
    setLoadError(undefined)

    // Route id loads artwork from BFF then maps into form values below.
    // Public getArtworkById does not need an admin JWT. Soft empty on miss. No clearSession here.
    // Save still sends the HttpOnly JWT through ArtworkForm multipart update.
    getArtworkById(id)
      .then((data) => {
        if (!cancelled) setArtwork(data)
      })
      .catch(() => {
        // Soft empty state. Missing or failed load keeps the form unmounted.
        if (!cancelled) {
          setArtwork(null)
          setLoadError('This artwork did not load. Try again.')
        }
      })

    // Ignore stale responses when id changes before fetch completes.
    return () => {
      cancelled = true
    }
  }, [id])

  const listingHint = searchParams.get('listing')
  const listing = resolveListing(listingHint, artwork)
  const cancelHref = adminCatalogPath(listing)
  const backLabel = catalogBackLabel(listing)

  // Loading state while fetch is in flight.
  if (artwork === undefined) {
    return (
      <div className="artwork-editor-page">
        <header className="page-intro">
          <p className="subheading">Studio desk</p>
          <h1 className="page-intro__title font-display">Edit {pageKind(listing)}</h1>
        </header>
        <AdminFormPageSkeleton />
        <Link href={cancelHref} className="admin-resource__back">
          {backLabel}
        </Link>
      </div>
    )
  }

  // Error or missing record after fetch finished.
  if (!artwork) {
    return (
      <div className="artwork-editor-page">
        <header className="page-intro">
          <p className="subheading">Studio desk</p>
          <h1 className="page-intro__title font-display">Edit {pageKind(listing)}</h1>
          <p className="page-intro__lede">{loadError ?? 'Artwork not found.'}</p>
        </header>
        <Link href={cancelHref} className="admin-resource__back">
          {backLabel}
        </Link>
      </div>
    )
  }

  // Map API DTO into ArtworkForm field values for edit mode.
  const initialValues = mapArtworkToFormValues(artwork, listing)

  // key remounts form when listing context changes for the same artwork id.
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

      {/* Edit mode PATCHes multipart through BFF to artwork-service with the admin JWT. */}
      <ArtworkForm
        key={`${artwork.id}-${listing}`}
        mode="edit"
        listing={listing}
        initialValues={initialValues}
        initialArtwork={artwork}
        artworkId={String(artwork.id)}
        cancelHref={cancelHref}
      />

      <Link href={cancelHref} className="admin-resource__back">
        {backLabel}
      </Link>
    </div>
  )
}

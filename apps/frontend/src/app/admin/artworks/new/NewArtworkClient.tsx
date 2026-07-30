'use client'

// Create artwork page. Wires empty form values into multipart ArtworkForm.
// Data hop: listing query then emptyArtworkForm then createArtwork through /api/v1 BFF.
// Root /admin layout already gated ADMIN via middleware plus AuthGate before this mounts.
// Create needs the HttpOnly JWT. There is no detail GET to soft-fail on this page.
import Link from 'next/link'
import ArtworkForm from '@/components/admin/ArtworkForm'
import { adminCatalogPath } from '@/lib/admin'
import { emptyArtworkForm } from '@/lib/validation/artwork'
import type { ArtworkListing } from '@/types'
import { useSearchParams } from 'next/navigation'

function resolveListing(raw: string | null): ArtworkListing {
  // Default to portfolio when query param is missing or unknown.
  return raw === 'shop' ? 'shop' : 'portfolio'
}

function pageTitle(listing: ArtworkListing): string {
  return listing === 'shop' ? 'Add a listing' : 'Add a work'
}

function catalogBackLabel(listing: ArtworkListing): string {
  return listing === 'shop' ? 'Back to listings' : 'Back to works'
}

export default function NewArtworkPage() {
  const searchParams = useSearchParams()
  // listing query picks empty form defaults and cancel path after create.
  const listing = resolveListing(searchParams.get('listing'))
  // Cancel and back links return to the matching shop or portfolio catalog desk.
  const cancelHref = adminCatalogPath(listing)

  return (
    <div className="artwork-editor-page">
      <header className="page-intro">
        <p className="subheading">Studio desk</p>
        <h1 className="page-intro__title font-display">{pageTitle(listing)}</h1>
        <p className="page-intro__lede">
          {listing === 'shop'
            ? 'Add details and photos for this shop listing.'
            : 'Add details and photos for this portfolio work.'}
        </p>
      </header>

      {/* Create mode posts multipart fields through BFF to artwork-service with the admin JWT. */}
      <ArtworkForm
        mode="create"
        listing={listing}
        initialValues={emptyArtworkForm(listing)}
        cancelHref={cancelHref}
      />

      <Link href={cancelHref} className="admin-resource__back">
        {catalogBackLabel(listing)}
      </Link>
    </div>
  )
}

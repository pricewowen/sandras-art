'use client'

import DeleteArtworkControl from '@/components/admin/DeleteArtworkControl'
import { Button } from '@/components/ui/Button'
import { wrapArtworkTitleQuotes } from '@/lib/formatArtworkTitle'
import type { ArtworkListing } from '@/types'

type ArtworkDeleteZoneProps = {
  artworkId: string
  title: string
  listing: ArtworkListing
  redirectHref: string
  disabled?: boolean
}

/**
 * Danger zone on the same surface as the form card with confirm before delete.
 */
export default function ArtworkDeleteZone({
  artworkId,
  title,
  listing,
  redirectHref,
  disabled = false,
}: ArtworkDeleteZoneProps) {
  const isShop = listing === 'shop'
  const noun = isShop ? 'listing' : 'work'
  // Quoted title feeds both the danger copy and the confirm dialog heading.
  const displayTitle =
    wrapArtworkTitleQuotes(title) === '""' ? '"Untitled"' : wrapArtworkTitleQuotes(title)

  return (
    <section className="studio-danger-zone" aria-labelledby="artwork-danger-zone-title">
      <div className="studio-danger-zone__copy">
        <h3 id="artwork-danger-zone-title" className="studio-danger-zone__title">
          Delete {noun}
        </h3>
        <p className="studio-danger-zone__lede">
          Permanently remove {displayTitle} from the public {isShop ? 'shop' : 'portfolio'}{' '}
          catalog. Photos for this {noun} will be deleted from storage
          {isShop
            ? '. Customer orders keep their purchased title and price.'
            : ', and this cannot be undone here.'}
        </p>
      </div>

      <DeleteArtworkControl
        artworkId={artworkId}
        artworkTitle={displayTitle}
        listing={listing}
        redirectHref={redirectHref}
      >
        {({ openConfirm, deleting, disabled: busy }) => (
          <Button
            type="button"
            variant="secondary"
            className="studio-danger-zone__action"
            disabled={disabled || busy}
            onClick={openConfirm}
          >
            {deleting ? 'Deleting…' : isShop ? 'Delete listing' : 'Delete work'}
          </Button>
        )}
      </DeleteArtworkControl>
    </section>
  )
}

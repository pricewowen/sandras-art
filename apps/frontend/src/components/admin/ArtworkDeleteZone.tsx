'use client'

// Danger zone section on the edit artwork page below the save form.
// Wires DeleteArtworkControl so confirm then BFF DELETE share one UI block.
// Delete is separate from Save. Soft delete removes catalog row and blob images.
// Existing shop orders keep purchased title and price after listing delete.
import DeleteArtworkControl from '@/components/admin/DeleteArtworkControl'
import { Button } from '@/components/ui/Button'
import { wrapArtworkTitleQuotes } from '@/lib/format'
import type { ArtworkListing } from '@/types'

type ArtworkDeleteZoneProps = {
  artworkId: string
  title: string
  listing: ArtworkListing
  redirectHref: string
  disabled?: boolean
}

// Styled danger block with copy and a button wired to DeleteArtworkControl.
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
          Remove {displayTitle} from the {isShop ? 'shop' : 'portfolio'}.
          Photos are deleted
          {isShop ? '. Existing orders keep their title and price.' : '. This cannot be undone.'}
        </p>
      </div>

      <DeleteArtworkControl
        artworkId={artworkId}
        artworkTitle={displayTitle}
        listing={listing}
        redirectHref={redirectHref}
      >
        {({ openConfirm, deleting, disabled: busy }) => (
          // Button opens confirm dialog before BFF DELETE runs through deleteArtwork.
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

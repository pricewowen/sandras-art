import ArtworkStrip from '@/components/home/ArtworkStrip'
import { homeSectionAttrs, type HomeBand } from '@/components/home/homeBand'
import { getArtworks } from '@/lib/api'
import { mapArtworksToUi } from '@/lib/mappers/artwork'
import Link from 'next/link'

// Cap home strip length. Extra shop pieces stay on /shop.
const LIMIT = 10
// Same title for loaded, empty, and offline states so stock is never promised.
const SECTION_TITLE = 'Studio originals'

// Home page strip of available shop pieces.
// Data hop: getArtworks (listing=shop, status=available) then mapArtworksToUi then ArtworkStrip.
export default async function AvailableNowSection({ band }: { band: HomeBand }) {
  let artworks: ReturnType<typeof mapArtworksToUi> = []
  let error: string | null = null

  // listing 'shop' and status 'available' keep portfolio and sold pieces out of this strip.
  try {
    // Category All, page 0, LIMIT. Goes to artwork-service via api.ts.
    const res = await getArtworks('All', 0, LIMIT, 'shop', 'available')
    if (!res) {
      // Soft null from api.ts without throwing.
      error = "We couldn't load the shop. Try again in a moment."
    } else {
      // Map API DTOs to UiArtwork objects for ArtworkStrip cards.
      artworks = mapArtworksToUi(res.data.items)
    }
  } catch {
    // Network or server error. Soft fail with retry links.
    error = "We couldn't load the shop. Try again in a moment."
  }

  return (
    <section {...homeSectionAttrs(band)}>
      <div className="container-page">
        {error ? (
          // Soft fail when getArtworks fails.
          <div className="artwork-strip">
            <h2 className="artwork-strip__title font-display">{SECTION_TITLE}</h2>
            <div className="artwork-strip__notice browse-empty" role="alert">
              <p className="browse-empty__lede">{error}</p>
              <div className="browse-empty__actions">
                <Link href="/shop" className="browse-empty__action">
                  Shop originals
                </Link>
                <Link href="/contact" className="browse-empty__action">
                  Contact Sandra
                </Link>
              </div>
            </div>
          </div>
        ) : artworks.length === 0 ? (
          // Successful fetch but no available shop listings right now.
          <div className="artwork-strip">
            <h2 className="artwork-strip__title font-display">{SECTION_TITLE}</h2>
            <div className="artwork-strip__notice browse-empty">
              <p className="browse-empty__lede">
                Nothing in the shop right now.
              </p>
              <div className="browse-empty__actions">
                <Link href="/shop" className="browse-empty__action">
                  Shop originals
                </Link>
                <Link href="/commission" className="browse-empty__action">
                  Request a commission
                </Link>
              </div>
            </div>
          </div>
        ) : (
          // Mapped shop artworks feed the carousel. detailPath forces /shop/[id] links.
          <ArtworkStrip artworks={artworks} title={SECTION_TITLE} detailPath="/shop" />
        )}
      </div>
    </section>
  )
}

export function AvailableNowSectionFallback({ band }: { band: HomeBand }) {
  // Suspense skeleton while getArtworks runs on the server.
  return (
    <section {...homeSectionAttrs(band)}>
      <div className="container-page">
        <div className="artwork-strip">
          <h2 className="artwork-strip__title font-display">{SECTION_TITLE}</h2>
          <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {[1, 2, 3, 4].map((key) => (
              <li key={key} className="card-border overflow-hidden">
                <div className="skeleton aspect-square" />
                <div className="space-y-2 p-4">
                  <div className="skeleton h-5 w-2/3 rounded-md" />
                  <div className="skeleton h-4 w-1/3 rounded-md" />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

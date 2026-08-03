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
// Data hop: getArtworks (listing=shop, shopStatus=available) then mapArtworksToUi then ArtworkStrip.
// Soft-fails to an empty notice when the gateway or artwork-service is down.
// Not the full catalog browse flow. No facets sidebar and no soft URL replaceState here.
// Shop Available cards still lead to detail, then the purchase checkout hop when price is set.
export default async function AvailableNowSection({ band }: { band: HomeBand }) {
  // Empty until the fetch succeeds. Soft-fail paths leave this array empty.
  let artworks: ReturnType<typeof mapArtworksToUi> = []
  // Non-null means show the error notice instead of the strip or empty shop copy.
  let error: string | null = null

  // listing shop and shopStatus available keep portfolio and sold pieces out of this strip.
  try {
    // Page 0, size LIMIT. Goes through the BFF then gateway then artwork-service.
    const res = await getArtworks({
      listing: 'shop',
      shopStatus: 'available',
      page: 0,
      size: LIMIT,
    })
    if (!res) {
      // Soft null from api.ts without throwing. Same visitor-facing copy as catch.
      error = "We couldn't load the shop. Try again in a moment."
    } else {
      // Map API DTOs to UiArtwork objects for ArtworkStrip cards.
      artworks = mapArtworksToUi(res.data.items)
    }
  } catch {
    // Network or server throw. Soft fail with retry links, never crash the home page.
    error = "We couldn't load the shop. Try again in a moment."
  }

  return (
    // band picks the alternating light or dark home section background.
    <section {...homeSectionAttrs(band)}>
      <div className="container-page">
        {error ? (
          // Soft fail when getArtworks returns null or throws.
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
                {/* Commission CTA gives a next step when the shop is empty on purpose. */}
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
  // Suspense skeleton while getArtworks runs on the server inside AvailableNowSection.
  // Reuses strip scroller classes so mobile is one row (not a 2x2 grid); desktop stays ~4-across.
  return (
    <section {...homeSectionAttrs(band)}>
      <div className="container-page">
        <div className="artwork-strip">
          <div className="artwork-strip__header">
            <h2 className="artwork-strip__title font-display">{SECTION_TITLE}</h2>
          </div>
          <div className="artwork-strip__row">
            <ul className="artwork-strip__scroller" aria-hidden>
              {[1, 2, 3, 4].map((key) => (
                <li key={key} className="artwork-strip__item">
                  <div className="card-border overflow-hidden">
                    <div className="skeleton aspect-square" />
                    <div className="space-y-2 p-4">
                      <div className="skeleton h-5 w-2/3 rounded-md" />
                      <div className="skeleton h-4 w-1/3 rounded-md" />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

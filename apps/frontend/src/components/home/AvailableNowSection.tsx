'use client'

import ArtworkStrip from '@/components/home/ArtworkStrip'
import { homeSectionAttrs, type HomeBand } from '@/components/home/homeBand'
import { getArtworks } from '@/lib/api'
import { mapArtworksToUi } from '@/lib/mappers/artwork'
import type { Artwork } from '@/types/artwork'
import Link from 'next/link'
import { useEffect, useState } from 'react'

const LIMIT = 10
/** Works for loaded, empty, and offline states — invites buying without promising stock. */
const SECTION_TITLE = 'Studio originals'

export default function AvailableNowSection({ band }: { band: HomeBand }) {
  const [artworks, setArtworks] = useState<Artwork[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function run() {
      setLoading(true)
      setError(null)

      try {
        const res = await getArtworks('All', 0, LIMIT, 'shop', 'available')
        if (!cancelled) {
          setArtworks(mapArtworksToUi(res.data.items))
        }
      } catch {
        if (!cancelled) {
          setArtworks([])
          setError("We couldn't load the studio shop right now. Please try again in a moment.")
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void run()
    return () => {
      cancelled = true
    }
  }, [retryCount])

  return (
    <section {...homeSectionAttrs(band)}>
      <div className="container-page">
        {loading ? (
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
        ) : error ? (
          <div className="artwork-strip">
            <h2 className="artwork-strip__title font-display">{SECTION_TITLE}</h2>
            <div className="artwork-strip__notice browse-empty" role="alert">
              <p className="browse-empty__lede">{error}</p>
              <div className="browse-empty__actions">
                <button
                  type="button"
                  className="browse-empty__action"
                  onClick={() => setRetryCount((count) => count + 1)}
                >
                  Try again
                </button>
                <Link href="/shop" className="browse-empty__action">
                  Open the shop
                </Link>
                <Link href="/contact" className="browse-empty__action">
                  Contact Sandra
                </Link>
              </div>
            </div>
          </div>
        ) : artworks.length === 0 ? (
          <div className="artwork-strip">
            <h2 className="artwork-strip__title font-display">{SECTION_TITLE}</h2>
            <div className="artwork-strip__notice browse-empty">
              <p className="browse-empty__lede">
                New pieces land here when they are ready to leave the studio. Browse the shop, or
                request a commission in the meantime.
              </p>
              <div className="browse-empty__actions">
                <Link href="/shop" className="browse-empty__action">
                  Open the shop
                </Link>
                <Link href="/commission" className="browse-empty__action">
                  Request a commission
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <ArtworkStrip artworks={artworks} title={SECTION_TITLE} detailPath="/shop" />
        )}
      </div>
    </section>
  )
}

'use client'

import ArtworkStrip from '@/components/home/ArtworkStrip'
import { homeSectionAttrs, type HomeBand } from '@/components/home/homeBand'
import { getArtworks } from '@/lib/api'
import { mapArtworksToUi } from '@/lib/mappers/artwork'
import type { Artwork } from '@/types/artwork'
import { useEffect, useState } from 'react'

const LIMIT = 10

export default function AvailableNowSection({ band }: { band: HomeBand }) {
  const [artworks, setArtworks] = useState<Artwork[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)

      try {
        const res = await getArtworks('All', 0, LIMIT, 'shop', 'available')
        if (!cancelled) {
          setArtworks(mapArtworksToUi(res.data.items))
        }
      } catch {
        if (!cancelled) setArtworks([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [])

  if (!loading && artworks.length === 0) {
    return null
  }

  return (
    <section {...homeSectionAttrs(band)}>
      <div className="container-page">
        {loading ? (
          <div className="artwork-strip">
            <h2 className="artwork-strip__title font-display">Available Now</h2>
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
        ) : (
          <ArtworkStrip artworks={artworks} title="Available Now" detailPath="/shop" />
        )}
      </div>
    </section>
  )
}

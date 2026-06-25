'use client'

import ArtworkGrid from '@/components/portfolio/ArtworkGrid'
import Pagination from '@/components/portfolio/Pagination'
import FilterPills from '@/components/ui/FilterPills'
import { getArtworks } from '@/lib/api'
import { mapArtworksToUi } from '@/lib/mappers/artwork'
import type { Artwork, PortfolioFilter } from '@/types/artwork'
import Link from 'next/link'
import { useEffect, useState } from 'react'

const PAGE_SIZE = 4

export default function ShopGallery() {
  const [filter, setFilter] = useState<PortfolioFilter>('All')
  const [page, setPage] = useState(1)
  const [artworks, setArtworks] = useState<Artwork[]>([])
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)

      try {
        const res = await getArtworks(filter, page - 1, PAGE_SIZE, 'shop', 'available')
        if (cancelled) return
        setArtworks(mapArtworksToUi(res.data.items))
        setTotalPages(Math.max(1, res.data.totalPages))
      } catch {
        if (!cancelled) {
          setArtworks([])
          setError("Couldn't load shop pieces. Check that the API is running.")
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load().catch(() => {
      if (!cancelled) {
        setArtworks([])
        setError("Couldn't load shop pieces. Check that the API is running.")
        setLoading(false)
      }
    })
    return () => {
      cancelled = true
    }
  }, [filter, page, retryCount])

  function handleFilterChange(next: PortfolioFilter) {
    setFilter(next)
    setPage(1)
  }

  return (
    <>
      <div className="flex justify-center">
        <FilterPills active={filter} onChange={handleFilterChange} />
      </div>

      {loading ? (
        <ul className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {[1, 2].map((key) => (
            <li key={key} className="card-border overflow-hidden">
              <div className="skeleton aspect-square" />
              <div className="space-y-2 p-4">
                <div className="skeleton h-5 w-2/3 rounded-md" />
                <div className="skeleton h-4 w-1/3 rounded-md" />
              </div>
            </li>
          ))}
        </ul>
      ) : error ? (
        <div className="mt-12" role="alert">
          <p className="font-display text-xl">{error}</p>
          <button
            type="button"
            className="mt-6 inline-flex min-h-[44px] items-center font-semibold underline underline-offset-2"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try again
          </button>
        </div>
      ) : artworks.length === 0 ? (
        <div className="mt-12">
          <p className="font-display text-xl">Nothing available right now.</p>
          <p className="mt-2 max-w-md text-base">
            New studio pieces are added regularly, or Sandra can create something custom for you.
          </p>
          <Link
            href="/commission"
            className="mt-6 inline-flex min-h-[44px] items-center font-semibold underline underline-offset-2"
          >
            Request a commission
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-8">
            <ArtworkGrid
              artworks={artworks}
              variant="grid-product"
              detailPath="/shop"
            />
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </>
  )
}

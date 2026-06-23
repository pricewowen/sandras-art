'use client'

import ArtworkGrid from '@/components/portfolio/ArtworkGrid'
import Pagination from '@/components/portfolio/Pagination'
import FilterPills from '@/components/ui/FilterPills'
import { artworks as allArtworks } from '@/lib/data/artworks'
import type { PortfolioFilter } from '@/types/artwork'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'

const PAGE_SIZE = 4

function filterArtworks(filter: PortfolioFilter) {
  const available = allArtworks.filter((artwork) => artwork.status === 'Available')
  if (filter === 'All') return available
  return available.filter((artwork) => artwork.category === filter)
}

export default function ShopGallery() {
  const [filter, setFilter] = useState<PortfolioFilter>('All')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)

  const filtered = useMemo(() => filterArtworks(filter), [filter])
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageItems = useMemo(
    () => filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filtered, currentPage],
  )

  useEffect(() => {
    setLoading(true)
    const timer = window.setTimeout(() => setLoading(false), 300)
    return () => window.clearTimeout(timer)
  }, [filter, currentPage])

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
      ) : filtered.length === 0 ? (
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
            <ArtworkGrid artworks={pageItems} detailPath="/shop" />
          </div>
          <Pagination page={currentPage} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </>
  )
}

'use client'

import PortfolioExhibitCard from '@/components/portfolio/PortfolioExhibitCard'
import PortfolioNav from '@/components/portfolio/PortfolioNav'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { getArtworks } from '@/lib/api'
import { mapArtworksToUi } from '@/lib/mappers/artwork'
import type { Artwork, PortfolioFilter } from '@/types/artwork'
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

const API_PAGE_SIZE = 20
const DISPLAY_PAGE_SIZE = 6

async function fetchAllPortfolioArtworks(): Promise<Artwork[]> {
  const all: Artwork[] = []
  let page = 0
  let hasMore = true

  while (hasMore) {
    const res = await getArtworks('All', page, API_PAGE_SIZE, 'portfolio')
    const incoming = mapArtworksToUi(res.data.items)

    const existingIds = new Set(all.map((item) => item.id))
    all.push(...incoming.filter((item) => !existingIds.has(item.id)))

    hasMore = res.data.page + 1 < res.data.totalPages
    page += 1
  }

  return all
}

export default function PortfolioGallery() {
  const [catalog, setCatalog] = useState<Artwork[]>([])
  const [filter, setFilter] = useState<PortfolioFilter>('All')
  const [visibleCount, setVisibleCount] = useState(DISPLAY_PAGE_SIZE)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)

  const sentinelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)

      try {
        const items = await fetchAllPortfolioArtworks()
        if (!cancelled) setCatalog(items)
      } catch {
        if (!cancelled) {
          setCatalog([])
          setError("Couldn't load portfolio. Check that the API is running.")
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [retryCount])

  const filtered = useMemo(() => {
    if (filter === 'All') return catalog
    return catalog.filter((artwork) => artwork.category === filter)
  }, [catalog, filter])

  const visibleArtworks = filtered.slice(0, visibleCount)
  const hasMoreToShow = visibleCount < filtered.length

  useEffect(() => {
    setVisibleCount(DISPLAY_PAGE_SIZE)
  }, [filter])

  const loadMore = useCallback(() => {
    setVisibleCount((count) => Math.min(count + DISPLAY_PAGE_SIZE, filtered.length))
  }, [filtered.length])

  useEffect(() => {
    const node = sentinelRef.current
    if (!node || loading || !hasMoreToShow) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMore()
      },
      { rootMargin: '280px', threshold: 0 },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [hasMoreToShow, loadMore, loading, visibleCount, filtered.length])

  function handleFilterChange(next: PortfolioFilter) {
    setFilter(next)
  }

  if (loading) {
    return (
      <>
        <div className="portfolio-nav-wrap portfolio-nav-wrap--skeleton" aria-hidden>
          <div className="skeleton h-10 w-64 rounded-md" />
        </div>
        <div className="portfolio-exhibit-grid">
          {[1, 2, 3].map((key) => (
            <div key={key} className="portfolio-exhibit-card portfolio-exhibit-card--feature">
              <div className="skeleton portfolio-exhibit-card__image-skeleton" />
              <div className="mt-4 space-y-2">
                <div className="skeleton h-6 w-1/3 rounded-md" />
                <div className="skeleton h-4 w-1/2 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </>
    )
  }

  if (error) {
    return (
      <div className="portfolio-empty" role="alert">
        <p className="font-display text-2xl">{error}</p>
        <button
          type="button"
          className="mt-6 inline-flex min-h-[44px] items-center font-semibold underline underline-offset-2"
          onClick={() => setRetryCount((count) => count + 1)}
        >
          Try again
        </button>
      </div>
    )
  }

  return (
    <div className="portfolio-gallery">
      <ScrollReveal variant="fade-up">
        <PortfolioNav
          active={filter}
          onChange={handleFilterChange}
          resultCount={filtered.length}
        />
      </ScrollReveal>

      {filtered.length === 0 ? (
        <div className="portfolio-empty">
          <p className="font-display text-2xl">No works in this collection yet.</p>
          <p className="mt-3 max-w-md text-base leading-relaxed opacity-80">
            Explore other categories or discuss a custom commission with Sandra.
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
          <div className="portfolio-exhibit-grid">
            {visibleArtworks.map((artwork, index) => (
              <PortfolioExhibitCard key={artwork.id} artwork={artwork} index={index} />
            ))}
          </div>

          <div ref={sentinelRef} className="portfolio-sentinel" aria-hidden />

          {hasMoreToShow ? (
            <p className="portfolio-load-more">Loading more works…</p>
          ) : filtered.length > DISPLAY_PAGE_SIZE ? (
            <p className="portfolio-end-message">End of collection</p>
          ) : null}
        </>
      )}
    </div>
  )
}

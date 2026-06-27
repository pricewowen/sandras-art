'use client'

import ArtworkCard from '@/components/portfolio/ArtworkCard'
import ShopToolbar from '@/components/shop/ShopToolbar'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { getArtworks } from '@/lib/api'
import { mapArtworksToUi } from '@/lib/mappers/artwork'
import {
  type ShopTag,
  filterShopArtworks,
  isTagActive,
} from '@/lib/shop/filters'
import type { Artwork } from '@/types/artwork'
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

const API_PAGE_SIZE = 20
const DISPLAY_PAGE_SIZE = 8

async function fetchAllShopArtworks(): Promise<Artwork[]> {
  const all: Artwork[] = []
  let page = 0
  let hasMore = true

  while (hasMore) {
    const res = await getArtworks('All', page, API_PAGE_SIZE, 'shop', 'available')
    const incoming = mapArtworksToUi(res.data.items)

    const existingIds = new Set(all.map((item) => item.id))
    all.push(...incoming.filter((item) => !existingIds.has(item.id)))

    hasMore = res.data.page + 1 < res.data.totalPages
    page += 1
  }

  return all
}

export default function ShopGallery() {
  const [catalog, setCatalog] = useState<Artwork[]>([])
  const [search, setSearch] = useState('')
  const [activeTags, setActiveTags] = useState<ShopTag[]>([])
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
        const items = await fetchAllShopArtworks()
        if (!cancelled) setCatalog(items)
      } catch {
        if (!cancelled) {
          setCatalog([])
          setError("Couldn't load shop pieces. Check that the API is running.")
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

  const filtered = useMemo(
    () => filterShopArtworks(catalog, search, activeTags),
    [catalog, search, activeTags],
  )

  const visibleArtworks = filtered.slice(0, visibleCount)
  const hasMoreToShow = visibleCount < filtered.length

  useEffect(() => {
    setVisibleCount(DISPLAY_PAGE_SIZE)
  }, [search, activeTags])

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
      { rootMargin: '240px', threshold: 0 },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [hasMoreToShow, loadMore, loading, visibleCount, filtered.length])

  function handleToggleTag(tag: ShopTag) {
    setActiveTags((previous) => {
      if (isTagActive(previous, tag.type, tag.value)) {
        return previous.filter((item) => item.id !== tag.id)
      }
      const withoutType = previous.filter((item) => item.type !== tag.type)
      return [...withoutType, tag]
    })
  }

  function handleRemoveTag(tagId: string) {
    setActiveTags((previous) => previous.filter((tag) => tag.id !== tagId))
  }

  function handleClearAll() {
    setSearch('')
    setActiveTags([])
  }

  if (loading) {
    return (
      <>
        <div className="shop-toolbar shop-toolbar--skeleton" aria-hidden>
          <div className="skeleton h-12 w-full rounded-md" />
          <div className="mt-4 flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5].map((key) => (
              <div key={key} className="skeleton h-9 w-24 rounded-full" />
            ))}
          </div>
        </div>
        <ul className="product-grid product-grid--uniform shop-grid-wrap mt-8">
          {[1, 2, 3, 4].map((key) => (
            <li key={key}>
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
      </>
    )
  }

  if (error) {
    return (
      <div className="shop-empty" role="alert">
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
    <div className="shop-gallery">
      <ScrollReveal variant="fade-up">
        <ShopToolbar
          search={search}
          onSearchChange={setSearch}
          activeTags={activeTags}
          onToggleTag={handleToggleTag}
          onRemoveTag={handleRemoveTag}
          onClearAll={handleClearAll}
          resultCount={filtered.length}
          totalCount={catalog.length}
        />
      </ScrollReveal>

      {filtered.length === 0 ? (
        <div className="shop-empty">
          <p className="font-display text-2xl">No pieces match your search.</p>
          <p className="mt-3 max-w-md text-base leading-relaxed opacity-80">
            Try removing a filter or browse all available studio work.
          </p>
          {activeTags.length > 0 || search.trim() ? (
            <button
              type="button"
              className="mt-6 inline-flex min-h-[44px] items-center font-semibold underline underline-offset-2"
              onClick={handleClearAll}
            >
              Clear filters
            </button>
          ) : (
            <Link
              href="/commission"
              className="mt-6 inline-flex min-h-[44px] items-center font-semibold underline underline-offset-2"
            >
              Request a commission
            </Link>
          )}
        </div>
      ) : (
        <div className="shop-grid-wrap">
          <ul className="product-grid product-grid--uniform">
            {visibleArtworks.map((artwork, index) => (
              <li key={artwork.id}>
                <ScrollReveal variant="fade-up" delay={Math.min(index % 4, 3) * 80} once>
                  <ArtworkCard
                    artwork={artwork}
                    variant="grid-product"
                    detailPath="/shop"
                  />
                </ScrollReveal>
              </li>
            ))}
          </ul>

          <div ref={sentinelRef} className="shop-sentinel" aria-hidden />

          {hasMoreToShow ? (
            <p className="shop-load-more">Loading more pieces…</p>
          ) : filtered.length > DISPLAY_PAGE_SIZE ? (
            <p className="shop-end-message">You&apos;ve seen all matching pieces</p>
          ) : null}
        </div>
      )}
    </div>
  )
}

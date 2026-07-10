'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { getArtworks } from '@/lib/api'
import { mapArtworksToUi } from '@/lib/mappers/artwork'
import type { Artwork, ArtworkStatus, PortfolioFilter } from '@/types/artwork'

const API_PAGE_SIZE = 20
const FILTER_OPTIONS: { value: PortfolioFilter; label: string }[] = [
  { value: 'All', label: 'All' },
  { value: 'Wall Art', label: 'Wall Art' },
  { value: 'Tables', label: 'Tables' },
]

async function fetchAllArtworks(): Promise<Artwork[]> {
  const all: Artwork[] = []
  let page = 0
  let hasMore = true

  while (hasMore) {
    const res = await getArtworks('All', page, API_PAGE_SIZE)
    const incoming = mapArtworksToUi(res.data.items)

    const existingIds = new Set(all.map((item) => item.id))
    all.push(...incoming.filter((item) => !existingIds.has(item.id)))

    hasMore = res.data.page + 1 < res.data.totalPages
    page += 1
  }

  return all
}

function statusBadgeClass(status: ArtworkStatus): string {
  return status === 'Sold'
    ? 'admin-status-badge admin-status-badge--sold'
    : 'admin-status-badge admin-status-badge--available'
}

export default function ManagePortfolioList() {
  const [catalog, setCatalog] = useState<Artwork[]>([])
  const [filter, setFilter] = useState<PortfolioFilter>('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadArtworks = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const items = await fetchAllArtworks()
      setCatalog(items)
    } catch {
      setError('Unable to load portfolio artworks.')
      setCatalog([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadArtworks()
  }, [loadArtworks])

  const filteredItems = useMemo(() => {
    if (filter === 'All') return catalog
    return catalog.filter((item) => item.category === filter)
  }, [catalog, filter])

  if (loading) {
    return <p className="admin-empty">Loading portfolio...</p>
  }

  return (
    <div>
      <div className="admin-portfolio-toolbar">
        <div className="admin-portfolio-toolbar__filter">
          <Select
            label="Filter"
            name="portfolio-filter"
            value={filter}
            options={FILTER_OPTIONS}
            onChange={(event) => setFilter(event.target.value as PortfolioFilter)}
          />
        </div>
        <Button href="/admin/artworks/new">+ Add</Button>
      </div>

      {error ? <p className="admin-error">{error}</p> : null}

      {filteredItems.length === 0 && !error ? (
        <p className="admin-empty">No artworks found for this filter.</p>
      ) : (
        <div className="admin-portfolio-list">
          {filteredItems.map((artwork) => (
            <article key={artwork.id} className="admin-portfolio-row">
              <Image
                src={artwork.image}
                alt=""
                width={64}
                height={64}
                className="admin-portfolio-row__thumb"
                unoptimized
              />
              <div>
                <h2 className="admin-portfolio-row__title">{artwork.title}</h2>
                <p className="admin-portfolio-row__detail">{artwork.dimensions}</p>
              </div>
              <div className="admin-portfolio-row__meta">
                <p className="admin-portfolio-row__detail">{artwork.medium}</p>
                <span className={statusBadgeClass(artwork.status)}>{artwork.status}</span>
              </div>
              <div className="admin-portfolio-row__actions">
                <Link
                  href={`/admin/artworks/${artwork.id}/edit`}
                  className="admin-action-link"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  className="admin-action-btn"
                  disabled
                  title="Delete flow coming in PROJ-149"
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

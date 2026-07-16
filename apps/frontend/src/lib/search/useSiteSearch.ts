'use client'

import { loadSearchCatalog } from '@/lib/search/catalog'
import { searchSite } from '@/lib/search/searchSite'
import type { SearchResults } from '@/lib/search/types'
import type { Artwork } from '@/types/artwork'
import { useEffect, useMemo, useState } from 'react'

const emptyResults: SearchResults = { preview: [], totalCount: 0 }

export function useSiteSearch(query: string) {
  const [catalog, setCatalog] = useState<Artwork[]>([])
  const [loading, setLoading] = useState(true)

  // One catalog load on mount then score locally as the header query changes.
  useEffect(() => {
    let cancelled = false

    void loadSearchCatalog()
      .then((items) => {
        if (!cancelled) setCatalog(items)
      })
      .catch(() => {
        if (!cancelled) setCatalog([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const results = useMemo(() => {
    if (!query.trim()) return emptyResults
    return searchSite(query, catalog)
  }, [catalog, query])

  return { results, loading }
}

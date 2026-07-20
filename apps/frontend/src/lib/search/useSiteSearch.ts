'use client'

import { loadSearchCatalog } from '@/lib/search/catalog'
import { searchSite } from '@/lib/search/searchSite'
import type { SearchResults } from '@/lib/search/types'
import type { Artwork } from '@/types/artwork'
import { useEffect, useMemo, useRef, useState } from 'react'

const emptyResults: SearchResults = { preview: [], totalCount: 0 }
const EMPTY_RETRY_MS = 2500

export function useSiteSearch(query: string) {
  const [catalog, setCatalog] = useState<Artwork[]>([])
  const [loading, setLoading] = useState(true)
  const catalogRef = useRef(catalog)
  catalogRef.current = catalog

  // Load artwork catalog on mount; retry when empty; refresh after auth/nav focus.
  useEffect(() => {
    let cancelled = false
    let retryTimer: ReturnType<typeof setTimeout> | undefined

    async function load(force = false) {
      if (!cancelled) setLoading(true)

      try {
        const items = await loadSearchCatalog(force ? { force: true } : undefined)
        if (cancelled) return

        setCatalog(items)

        // Services may still be starting — keep trying until artworks appear.
        if (items.length === 0) {
          retryTimer = setTimeout(() => {
            void load(true)
          }, EMPTY_RETRY_MS)
        }
      } catch {
        if (!cancelled) setCatalog([])
        retryTimer = setTimeout(() => {
          void load(true)
        }, EMPTY_RETRY_MS)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()

    function refreshIfEmpty() {
      if (catalogRef.current.length === 0) {
        void load(true)
      }
    }

    // Login/logout remounts or auth-change can leave an empty cached miss behind.
    function onAuthChange() {
      void load(true)
    }

    window.addEventListener('focus', refreshIfEmpty)
    window.addEventListener('auth-change', onAuthChange)

    return () => {
      cancelled = true
      if (retryTimer) clearTimeout(retryTimer)
      window.removeEventListener('focus', refreshIfEmpty)
      window.removeEventListener('auth-change', onAuthChange)
    }
  }, [])

  const results = useMemo(() => {
    if (!query.trim()) return emptyResults
    return searchSite(query, catalog)
  }, [catalog, query])

  return { results, loading, catalogReady: catalog.length > 0 }
}

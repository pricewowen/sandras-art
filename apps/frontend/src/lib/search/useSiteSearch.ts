'use client'

// React hook: loads merged catalog cache and runs client-side header search.
// Catalog rows are UiArtwork from loadSearchCatalog after mapArtworksToUi.
import { ARTWORK_CATALOG_CHANGED_EVENT, loadSearchCatalog } from '@/lib/search/catalog'
import { searchSite } from '@/lib/search/searchSite'
import type { SearchResults } from '@/lib/search/types'
import type { UiArtwork } from '@/types/artwork'
import { useEffect, useMemo, useRef, useState } from 'react'

const emptyResults: SearchResults = { preview: [], totalCount: 0 }
// Retry empty catalog while microservices finish booting after deploy.
const EMPTY_RETRY_MS = 2500
const MAX_EMPTY_RETRIES = 4

export function useSiteSearch(query: string) {
  // Cached UI artworks for in-memory searchSite scoring.
  const [catalog, setCatalog] = useState<UiArtwork[]>([])
  const [loading, setLoading] = useState(true)
  // Ref lets focus handler see latest length without re-subscribing listeners.
  const catalogRef = useRef(catalog)

  useEffect(() => {
    catalogRef.current = catalog
  }, [catalog])

  // Load artwork catalog on mount with retry on empty or error and refresh after auth or focus.
  useEffect(() => {
    let cancelled = false
    let retryTimer: ReturnType<typeof setTimeout> | undefined
    let emptyRetries = 0
    // Monotonic id so an older load cannot overwrite a newer one.
    let requestId = 0

    async function load(force = false) {
      const myId = ++requestId
      // Ignore stale responses when a newer load or unmount wins the race.
      if (!cancelled) setLoading(true)

      try {
        // force clears module caches then refetches via gateway and artwork-service.
        const items = await loadSearchCatalog(force ? { force: true } : undefined)
        if (cancelled || myId !== requestId) return

        setCatalog(items)

        // Services may still be starting so retry a few times then stop on a real empty catalog.
        if (items.length === 0 && emptyRetries < MAX_EMPTY_RETRIES) {
          emptyRetries += 1
          retryTimer = setTimeout(() => {
            void load(true)
          }, EMPTY_RETRY_MS)
        } else if (items.length > 0) {
          emptyRetries = 0
        }
      } catch {
        if (cancelled || myId !== requestId) return
        setCatalog([])
        if (emptyRetries < MAX_EMPTY_RETRIES) {
          emptyRetries += 1
          retryTimer = setTimeout(() => {
            void load(true)
          }, EMPTY_RETRY_MS)
        }
      } finally {
        if (!cancelled && myId === requestId) setLoading(false)
      }
    }

    void load()

    function refreshIfEmpty() {
      // Tab focus only refetches when the user still sees an empty grid.
      if (catalogRef.current.length === 0) {
        emptyRetries = 0
        void load(true)
      }
    }

    // Login or logout can leave an empty cached miss behind in the module cache.
    function onAuthChange() {
      emptyRetries = 0
      void load(true)
    }

    // Admin create update or delete cleared the module cache so refetch into React state.
    function onCatalogChanged() {
      emptyRetries = 0
      void load(true)
    }

    window.addEventListener('focus', refreshIfEmpty)
    window.addEventListener('auth-change', onAuthChange)
    window.addEventListener(ARTWORK_CATALOG_CHANGED_EVENT, onCatalogChanged)

    return () => {
      cancelled = true
      if (retryTimer) clearTimeout(retryTimer)
      window.removeEventListener('focus', refreshIfEmpty)
      window.removeEventListener('auth-change', onAuthChange)
      window.removeEventListener(ARTWORK_CATALOG_CHANGED_EVENT, onCatalogChanged)
    }
  }, [])

  const results = useMemo(() => {
    // searchSite runs in memory over the cached UI artwork list.
    if (!query.trim()) return emptyResults
    return searchSite(query, catalog)
  }, [catalog, query])

  // catalogReady tells the header to show results only after at least one row loaded.
  return { results, loading, catalogReady: catalog.length > 0 }
}

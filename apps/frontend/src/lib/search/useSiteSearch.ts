'use client'

// Header search hook: debounced gateway GET /artworks/search plus static page entries.
// Not the live catalog browse path. Shop and portfolio grids use catalog.ts instead.
// Hop: typed query, then searchArtworks (BFF), then gateway, then artwork-service,
// then mapArtworksToUi, then searchSite merges static entries and scores rows.
import { searchArtworks } from '@/lib/api'
import { ARTWORK_CATALOG_CHANGED_EVENT } from '@/lib/search/catalog'
import { searchSite } from '@/lib/search/searchSite'
import type { SearchResults } from '@/lib/search/types'
import { mapArtworksToUi } from '@/lib/mappers/artwork'
import type { UiArtwork } from '@/types/artwork'
import { useEffect, useMemo, useRef, useState } from 'react'

const emptyResults: SearchResults = { preview: [], totalCount: 0 }
// Cap gateway hits so the typeahead stays small and fast.
const SEARCH_LIMIT = 20
// Wait for typing to settle before hitting the BFF.
const DEBOUNCE_MS = 220

export function useSiteSearch(query: string) {
  // Mapped UiArtwork hits from the latest successful searchArtworks response.
  const [hits, setHits] = useState<UiArtwork[]>([])
  const [loading, setLoading] = useState(false)
  // False until the first successful API response for the current query.
  const [catalogReady, setCatalogReady] = useState(false)
  // Bumped when admin CMS invalidates catalogs so an open search refetches.
  const [refreshToken, setRefreshToken] = useState(0)
  // Monotonic id so older in-flight responses cannot overwrite newer ones.
  const requestIdRef = useRef(0)

  useEffect(() => {
    const trimmed = query.trim()
    if (!trimmed) {
      // Empty box clears hits without calling the gateway.
      requestIdRef.current += 1
      setHits([])
      setLoading(false)
      setCatalogReady(false)
      return
    }

    let cancelled = false
    const debounceTimer = setTimeout(() => {
      const myId = ++requestIdRef.current
      setLoading(true)

      void (async () => {
        try {
          // searchArtworks goes to the BFF then gateway then artwork-service search endpoint.
          const apiHits = await searchArtworks(trimmed, SEARCH_LIMIT)
          if (cancelled || myId !== requestIdRef.current) return

          if (apiHits == null) {
            // Soft-fail from the API helper. Dropdown stays empty and not ready.
            setHits([])
            setCatalogReady(false)
            return
          }

          // ApiArtwork DTOs become UiArtwork before searchSite scores them.
          setHits(mapArtworksToUi(apiHits))
          setCatalogReady(true)
        } catch {
          if (cancelled || myId !== requestIdRef.current) return
          // Unexpected throw still soft-fails the typeahead.
          setHits([])
          setCatalogReady(false)
        } finally {
          // Only the active request may clear Searching. Cancelled races left loading stuck.
          if (!cancelled && myId === requestIdRef.current) {
            setLoading(false)
          }
        }
      })()
    }, DEBOUNCE_MS)

    return () => {
      cancelled = true
      clearTimeout(debounceTimer)
    }
  }, [query, refreshToken])

  useEffect(() => {
    function onCatalogChanged() {
      // Admin create/update/delete bumps refreshToken so the open query refetches.
      setRefreshToken((token) => token + 1)
    }

    window.addEventListener(ARTWORK_CATALOG_CHANGED_EVENT, onCatalogChanged)
    return () => window.removeEventListener(ARTWORK_CATALOG_CHANGED_EVENT, onCatalogChanged)
  }, [])

  const results = useMemo(() => {
    if (!query.trim()) return emptyResults
    // Client-side score and merge with static pages. No second gateway hop here.
    return searchSite(query, hits)
  }, [hits, query])

  // catalogReady stays true once we have hits even if a later soft-fail flips the flag briefly.
  return { results, loading, catalogReady: catalogReady || hits.length > 0 }
}

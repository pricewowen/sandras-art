'use client'

import type { ReactNode, Ref } from 'react'

// Shared layout shell for shop, portfolio, and admin catalog grids.
// Parent owns fetch, soft-fail error string, and sidebar. This shell only switches chrome.
type CatalogBrowseShellProps = {
  /** Extra classes on the browse layout (e.g. admin-catalog). */
  className?: string
  loading: boolean
  // Soft-fail message from useCatalogBrowse when getArtworks fails.
  error: string | null
  loadingUI: ReactNode
  errorUI: ReactNode
  sidebar: ReactNode
  // Anchor for scroll-into-view when the page query changes.
  resultsTopRef: Ref<HTMLDivElement>
  children: ReactNode
}

/** Shared loading, error, sidebar, and results chrome for public and admin catalogs. */
export default function CatalogBrowseShell({
  className = 'browse-layout',
  loading,
  error,
  loadingUI,
  errorUI,
  sidebar,
  resultsTopRef,
  children,
}: CatalogBrowseShellProps) {
  // Show skeleton until getArtworks and mapper finish.
  if (loading) return <>{loadingUI}</>
  // Soft fail replaces the whole layout with retry actions from the parent.
  if (error) return <>{errorUI}</>

  return (
    <div className={className}>
      {sidebar}
      <div className="browse-results" ref={resultsTopRef}>
        {children}
      </div>
    </div>
  )
}

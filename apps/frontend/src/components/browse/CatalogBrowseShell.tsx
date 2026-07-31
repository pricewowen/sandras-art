'use client'

// Shared layout shell for shop, portfolio, and admin catalog grids.
// Parent owns fetch, soft-fail error string, URL filters, and sidebar. This shell only switches chrome.
// Loading and error short-circuit before the sidebar and results region mount.
import type { ReactNode, Ref } from 'react'

type CatalogBrowseShellProps = {
  /** Extra classes on the browse layout (e.g. admin-catalog). */
  className?: string
  // True while the current URL page + facets are loading.
  loading: boolean
  // Soft-fail message from useCatalogBrowse when getArtworks fails.
  error: string | null
  loadingUI: ReactNode
  errorUI: ReactNode
  // Usually BrowseFiltersSidebar. Commits rewrite catalog URL filters upstream.
  sidebar: ReactNode
  // Anchor for scroll-into-view when the page query changes (server pagination).
  resultsTopRef: Ref<HTMLDivElement>
  // Results toolbar, grid of the current server page, and CatalogPagination.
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
  // Show skeleton until getArtworks and mapper finish for this URL.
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

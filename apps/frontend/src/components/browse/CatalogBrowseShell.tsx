'use client'

// Shared layout shell for shop, portfolio, and admin catalog grids.
// Parent owns fetch, soft-fail error string, URL filters, and sidebar. This shell only switches chrome.
// Full-layout skeleton only on the first load (before hasSettled, including RSC-seeded first paint).
// Later filter or page soft-URL loads keep the sidebar and grid mounted at full opacity.
// Toolbar Loading copy and aria-busy signal refresh instead of dimming cards.
import type { ReactNode, Ref } from 'react'

type CatalogBrowseShellProps = {
  /** Extra classes on the browse layout (e.g. admin-catalog). */
  className?: string
  // True while the current URL page is loading (facets may still settle after).
  loading: boolean
  /**
   * False until the first catalog attempt finishes (or RSC seeded).
   * While false, loading/error replace the whole layout. After settle, only results swap.
   */
  hasSettled: boolean
  // Soft-fail message from useCatalogBrowse when getArtworks fails.
  error: string | null
  loadingUI: ReactNode
  errorUI: ReactNode
  // Usually BrowseFiltersSidebar. Commits soft-update catalog URL filters upstream.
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
  hasSettled,
  error,
  loadingUI,
  errorUI,
  sidebar,
  resultsTopRef,
  children,
}: CatalogBrowseShellProps) {
  // First paint only: skeleton until getArtworks finishes for the entry URL.
  if (!hasSettled && loading) return <>{loadingUI}</>
  // First-load soft fail replaces the whole layout with retry actions from the parent.
  if (!hasSettled && error) return <>{errorUI}</>

  return (
    <div className={className}>
      {sidebar}
      <div
        className="browse-results"
        ref={resultsTopRef}
        aria-busy={loading || undefined}
      >
        {error ? errorUI : children}
      </div>
    </div>
  )
}

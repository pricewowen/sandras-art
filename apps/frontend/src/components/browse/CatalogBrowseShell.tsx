'use client'

import type { ReactNode, Ref } from 'react'

type CatalogBrowseShellProps = {
  /** Extra classes on the browse layout (e.g. admin-catalog). */
  className?: string
  loading: boolean
  error: string | null
  loadingUI: ReactNode
  errorUI: ReactNode
  sidebar: ReactNode
  resultsTopRef: Ref<HTMLDivElement>
  children: ReactNode
}

/**
 * Shared loading / error / sidebar + results chrome for public and admin catalogs.
 * Row rendering and empty-state copy stay in the parent.
 */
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
  // Loading and error short-circuit before sidebar/results so skeletons stay full-width.
  if (loading) return <>{loadingUI}</>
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

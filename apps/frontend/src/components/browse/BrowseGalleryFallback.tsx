// Skeleton placeholder while loadBrowseSeed or getArtworks loads one catalog page.
// Mirrors browse-layout so the real sidebar and grid do not jump on first paint.
// Used by shop/portfolio loading.tsx (full shell) and CatalogBrowsePage Suspense (results only).
// After the first seed settles, soft URL filter changes dim results instead of remounting this shell.
// Twelve tiles = three rows × four columns on the catalog desktop grid.
const SKELETON_TILES = Array.from({ length: 12 }, (_, index) => index + 1)

function CatalogGridSkeleton() {
  return (
    <ul className="product-grid product-grid--catalog-loading" aria-hidden>
      {SKELETON_TILES.map((key) => (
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
  )
}

/** Full browse layout skeleton (sidebar + grid). Route loading.tsx. */
export default function BrowseGalleryFallback() {
  return (
    <div className="browse-layout">
      <div className="browse-sidebar" aria-hidden>
        <div className="skeleton h-64 w-full rounded-md" />
      </div>
      <div className="browse-grid-wrap">
        <CatalogGridSkeleton />
      </div>
    </div>
  )
}

/**
 * Results-only skeleton for Suspense inside CatalogBrowsePage.
 * Page intro already painted. Avoid a second sidebar-sized chrome stack.
 */
export function BrowseGalleryResultsFallback() {
  return (
    <div className="browse-grid-wrap" aria-busy>
      <CatalogGridSkeleton />
    </div>
  )
}

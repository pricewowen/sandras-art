// Skeleton placeholder while loadBrowseSeed or getArtworks loads one catalog page.
// Mirrors browse-layout so the real sidebar and grid do not jump on first paint.
// Used by CatalogBrowsePage Suspense, shop/portfolio loading.tsx, and admin catalog hydrate.
export default function BrowseGalleryFallback() {
  return (
    <div className="browse-layout">
      {/* Sidebar skeleton matches BrowseFiltersSidebar width before facets arrive. */}
      <div className="browse-sidebar" aria-hidden>
        <div className="skeleton h-64 w-full rounded-md" />
      </div>
      <div className="browse-grid-wrap">
        {/* Nine card shells approximate one server page of grid tiles. */}
        <ul className="product-grid">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((key) => (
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
      </div>
    </div>
  )
}

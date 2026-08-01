// Desk-row skeleton for admin listings/works catalog hydrate (not the public product grid).
// Used by AdminCatalogPage Suspense and AdminCatalogGallery first-load loadingUI.
// No BFF fetch here. Parent gallery owns useCatalogBrowse and admin JWT list loads.
export default function AdminCatalogGalleryFallback() {
  return (
    <div className="browse-layout admin-catalog">
      {/* Sidebar and five row shells mirror the real desk layout while artwork pages load. */}
      <div className="browse-sidebar" aria-hidden>
        <div className="skeleton h-64 w-full rounded-md" />
      </div>
      <div className="browse-results">
        <ul className="admin-desk-list" aria-hidden>
          {[1, 2, 3, 4, 5].map((key) => (
            <li key={key} className="admin-desk-row admin-desk-row--skel">
              <div className="skeleton admin-desk-row__thumb" />
              <div className="admin-desk-row__meta">
                <div>
                  <div className="skeleton admin-dash-skel admin-dash-skel--line" />
                  <div className="skeleton admin-dash-skel admin-dash-skel--line-sm" />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

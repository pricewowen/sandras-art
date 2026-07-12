export default function BrowseGalleryFallback() {
  return (
    <div className="browse-layout">
      <div className="browse-sidebar" aria-hidden>
        <div className="skeleton h-64 w-full rounded-md" />
      </div>
      <ul className="product-grid product-grid--uniform browse-grid-wrap">
        {[1, 2, 3, 4].map((key) => (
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
  )
}

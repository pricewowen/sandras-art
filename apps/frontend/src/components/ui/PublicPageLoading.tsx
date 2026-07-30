// Shared thin loading shells for public routes. No data fetch happens here.
// Route loading.tsx files import these so slow navigations keep page chrome visible
// while RSC or client trees stream in. Copy for intros is known at the route, so the
// real title can show immediately above skeleton body blocks.
import { homeSectionAttrs } from '@/components/home/homeBand'

/** Marketing and form pages with a page-intro header already known at the route. */
export function PublicPageLoading({
  subheading,
  title,
  lede,
}: {
  subheading: string
  title: string
  lede: string
}) {
  // Same light band class as finished marketing pages so the shell does not flash bands.
  const { className: bandClass } = homeSectionAttrs('light')

  return (
    <section className={bandClass}>
      <div className="container-page">
        {/* Real intro copy is static per route. Only the body below is a placeholder. */}
        <header className="page-intro">
          <p className="subheading">{subheading}</p>
          <h1 className="page-intro__title font-display">{title}</h1>
          <p className="page-intro__lede">{lede}</p>
        </header>
        <div className="space-y-4" aria-busy aria-live="polite">
          <p className="browse-results__range">Loading…</p>
          {/* Generic block skeletons stand in for form or content sections. */}
          <div className="skeleton h-64 w-full rounded-md" />
          <div className="skeleton h-8 w-2/3 rounded-md" />
          <div className="skeleton h-8 w-1/2 rounded-md" />
        </div>
      </div>
    </section>
  )
}

/** Shop or portfolio artwork detail while getArtworkById streams through the BFF. */
export function BrowseDetailLoading() {
  const { className: bandClass } = homeSectionAttrs('light')

  return (
    <section className={`${bandClass} browse-detail`} aria-busy aria-live="polite">
      <div className="container-page browse-detail__inner">
        <div className="browse-detail__main">
          <div className="browse-detail__gallery">
            {/* Mirror ArtworkImageGallery rail and stage so the shell matches final layout. */}
            <div className="browse-gallery browse-gallery--rail browse-gallery--skeleton">
              <div className="browse-gallery__stage-wrap">
                <div className="browse-gallery__stage skeleton" aria-hidden />
              </div>
              <ul className="browse-gallery__thumbs" aria-hidden>
                {Array.from({ length: 5 }, (_, index) => (
                  <li key={`detail-load-thumb-${index}`}>
                    <span className="browse-gallery__thumb skeleton" />
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Sidebar placeholders for title, price, description, and CTA. */}
          <aside className="browse-detail__sidebar space-y-3">
            <div className="skeleton h-4 w-24 rounded-md" />
            <div className="skeleton h-10 w-3/4 rounded-md" />
            <div className="skeleton h-8 w-1/3 rounded-md" />
            <div className="skeleton h-24 w-full rounded-md" />
            <div className="skeleton h-12 w-full rounded-md" />
          </aside>
        </div>
      </div>
    </section>
  )
}

/** Auth standalone routes (sign-in and sign-up) while the auth form tree loads. */
export function AuthPageLoading() {
  return (
    <div className="container-page py-12">
      <p className="browse-results__range" aria-live="polite">
        Loading…
      </p>
      {/* Single card-sized skeleton matches the centered auth form width. */}
      <div className="skeleton mx-auto h-80 max-w-md w-full rounded-md" />
    </div>
  )
}

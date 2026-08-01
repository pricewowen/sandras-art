import BrowseGalleryFallback from '@/components/browse/BrowseGalleryFallback'
import { homeSectionAttrs } from '@/components/home/homeBand'

// RSC loading shell for /portfolio while loadBrowseSeed runs for the current URL filters and page.
// Mirrors the real page intro so the swap to CatalogBrowsePage does not jump the header.
// After hydrate, filter and page changes soft-write the URL instead of remounting this shell.
export default function PortfolioLoading() {
  const { className: bandClass } = homeSectionAttrs('light')

  return (
    <section className={bandClass}>
      <div className="container-page">
        <header className="page-intro">
          <p className="subheading">Studio archive</p>
          <h1 className="page-intro__title font-display">Portfolio</h1>
          <p className="page-intro__lede">Browse past commissions and completed studio work.</p>
        </header>
        <BrowseGalleryFallback />
      </div>
    </section>
  )
}

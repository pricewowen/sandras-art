import BrowseGalleryFallback from '@/components/browse/BrowseGalleryFallback'
import { homeSectionAttrs } from '@/components/home/homeBand'

// RSC loading shell for /shop while loadBrowseSeed runs for the current URL filters and page.
// Mirrors the real page intro so the swap to CatalogBrowsePage does not jump the header.
export default function ShopLoading() {
  const { className: bandClass } = homeSectionAttrs('light')

  return (
    <section className={bandClass}>
      <div className="container-page">
        <header className="page-intro">
          <p className="subheading">Studio shop</p>
          <h1 className="page-intro__title font-display">Shop</h1>
          <p className="page-intro__lede">Original wood mosaics available to buy.</p>
        </header>
        {/* Same skeleton grid used while Suspense waits on BrowseGallery. */}
        <BrowseGalleryFallback />
      </div>
    </section>
  )
}

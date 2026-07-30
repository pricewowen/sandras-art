// Static nav and commission prompts merged into live artwork search results.
// No API hop. searchSite joins these with UiArtwork rows from searchArtworks.
// Header typeahead only. Catalog browse still uses the URL plus server page and facets.
import type { SearchResultType } from '@/lib/search/types'

interface StaticSearchEntry {
  // Stable id for React keys in the typeahead list.
  id: string
  // Primary line shown in the dropdown row.
  title: string
  // Secondary line under the title.
  subtitle: string
  // Navigation target when the user picks this row.
  href: string
  // Badge type shown beside the row (Shop, Portfolio, Commission, Page).
  type: SearchResultType
  // Optional thumb from public explore or marketing images.
  image?: string
  // Extra lowercase tokens for keyword matching in searchSite.
  keywords: string
}

// Hardcoded pages and commission prompts merge with live artworks in searchSite.
export const staticSearchEntries: StaticSearchEntry[] = [
  {
    // Shop landing promoted as the general browse entry in header search.
    id: 'page-browse',
    title: 'Browse',
    subtitle: 'Portfolio and available originals',
    // See all results from home and other routes also land on /shop by default.
    href: '/shop',
    type: 'Shop',
    image: '/images/explore/explore-shop.png',
    // Keywords cover both shop purchase wording and portfolio gallery wording.
    keywords:
      'browse shop buy purchase available originals for sale portfolio gallery wall art tables',
  },
  {
    // Direct portfolio catalog link for past studio work queries.
    id: 'page-browse-portfolio',
    title: 'Portfolio',
    subtitle: 'Past studio work',
    href: '/portfolio',
    type: 'Portfolio',
    image: '/images/explore/explore-portfolio.png',
    keywords: 'portfolio gallery past work studio archive browse',
  },
  {
    // Alternate shop phrasing so purchase wording still finds /shop.
    id: 'page-browse-shop',
    title: 'Available to purchase',
    subtitle: 'Shop listings',
    href: '/shop',
    type: 'Shop',
    image: '/images/explore/explore-shop.png',
    keywords: 'shop buy purchase available originals for sale browse',
  },
  {
    // Main commission request page for custom work queries.
    id: 'page-commission',
    title: 'Request a commission',
    subtitle: 'Custom panels, tables, and installations',
    href: '/commission',
    type: 'Commission',
    image: '/images/explore/explore-commissions.png',
    keywords:
      'commission custom bespoke installation wall panel tabletop furniture inlay calgary',
  },
  {
    // Keyword row that still navigates to the same commission form.
    id: 'commission-wall-panel',
    title: 'Wall panel commission',
    subtitle: 'Mosaic panels for homes and spaces',
    href: '/commission',
    type: 'Commission',
    image: '/images/explore/explore-commissions.png',
    keywords: 'wall panel wall art mosaic panel residential installation',
  },
  {
    // Tabletop keyword row for furniture and inlay commission searches.
    id: 'commission-tabletop',
    title: 'Tabletop commission',
    subtitle: 'Custom tabletops and inlays',
    href: '/commission',
    type: 'Commission',
    image: '/images/explore/explore-commissions.png',
    keywords: 'tabletop table furniture inlay dining coffee',
  },
  {
    // Installation keyword row for commercial and hospitality commission searches.
    id: 'commission-installation',
    title: 'Installation commission',
    subtitle: 'Large-scale and hospitality work',
    href: '/commission',
    type: 'Commission',
    image: '/images/explore/explore-commissions.png',
    keywords: 'installation office hospitality commercial feature wall',
  },
  {
    // About page for artist and studio keyword searches.
    id: 'page-about',
    title: 'About Sandra Armstrong',
    subtitle: 'Calgary wood mosaic artist',
    href: '/about',
    type: 'Page',
    image: '/images/about/about-meet.png',
    keywords: 'about sandra armstrong artist calgary studio process materials',
  },
  {
    // Contact page for email, phone, and studio visit queries.
    id: 'page-contact',
    title: 'Contact',
    subtitle: 'Studio visits and inquiries',
    href: '/contact',
    type: 'Page',
    image: '/images/contact/contact-meet.png',
    keywords: 'contact email phone studio visit inquiry calgary',
  },
]

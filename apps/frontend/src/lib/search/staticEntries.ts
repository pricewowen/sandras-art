import type { SearchResultType } from '@/lib/search/types'

export interface StaticSearchEntry {
  id: string
  title: string
  subtitle: string
  href: string
  type: SearchResultType
  image?: string
  keywords: string
}

export const staticSearchEntries: StaticSearchEntry[] = [
  {
    id: 'page-browse',
    title: 'Browse',
    subtitle: 'Portfolio pieces and originals available now',
    href: '/shop',
    type: 'Shop',
    image: 'https://sandraartdevstorage.blob.core.windows.net/artworks/portfolio.png',
    keywords:
      'browse shop buy purchase available originals for sale portfolio gallery wall art tables',
  },
  {
    id: 'page-browse-portfolio',
    title: 'Portfolio',
    subtitle: 'Past studio work',
    href: '/portfolio',
    type: 'Portfolio',
    image: 'https://sandraartdevstorage.blob.core.windows.net/artworks/portfolio.png',
    keywords: 'portfolio gallery past work studio archive browse',
  },
  {
    id: 'page-browse-shop',
    title: 'Available to purchase',
    subtitle: 'Shop listings',
    href: '/shop',
    type: 'Shop',
    image: 'https://sandraartdevstorage.blob.core.windows.net/artworks/shop.png',
    keywords: 'shop buy purchase available originals for sale browse',
  },
  {
    id: 'page-commission',
    title: 'Request a commission',
    subtitle: 'Custom wall panels, tables, and installations',
    href: '/commission',
    type: 'Commission',
    image: '/images/process/mosaic-assembly.png',
    keywords:
      'commission custom bespoke installation wall panel tabletop furniture inlay calgary',
  },
  {
    id: 'commission-wall-panel',
    title: 'Wall panel commission',
    subtitle: 'Bespoke mosaic panels for homes and spaces',
    href: '/commission',
    type: 'Commission',
    keywords: 'wall panel wall art mosaic panel residential installation',
  },
  {
    id: 'commission-tabletop',
    title: 'Tabletop commission',
    subtitle: 'Custom tabletops and furniture inlays',
    href: '/commission',
    type: 'Commission',
    keywords: 'tabletop table furniture inlay dining coffee',
  },
  {
    id: 'commission-installation',
    title: 'Installation commission',
    subtitle: 'Large-scale and hospitality installations',
    href: '/commission',
    type: 'Commission',
    keywords: 'installation office hospitality commercial feature wall',
  },
  {
    id: 'page-about',
    title: 'About Sandra Armstrong',
    subtitle: 'Calgary wood mosaic artist',
    href: '/about',
    type: 'Page',
    image: '/images/studio/artist-workbench.png',
    keywords: 'about sandra armstrong artist calgary studio process materials',
  },
  {
    id: 'page-contact',
    title: 'Contact',
    subtitle: 'Studio visits and inquiries',
    href: '/contact',
    type: 'Page',
    keywords: 'contact email phone studio visit inquiry calgary',
  },
]

import type { Artwork } from '@/types/artwork'

export const artworks: Artwork[] = [
  {
    id: '1',
    title: 'Boreal',
    category: 'Wall Art',
    dimensions: '24 × 36 in',
    medium: 'Walnut, birch, epoxy',
    price: 2400,
    status: 'Available',
    image: '/images/portfolio/boreal-wall-panel.png',
    description:
      'A vertical panel of tree-ring cross-sections arranged in an organic flow. Warm walnut and birch tones with subtle olive epoxy accents create depth across the surface.',
    listedAt: '2025-11-12',
  },
  {
    id: '2',
    title: 'Roots',
    category: 'Wall Art',
    dimensions: '30 × 20 in',
    medium: 'Mixed hardwood, dark grout',
    price: 1950,
    status: 'Sold',
    image: '/images/portfolio/roots-wall-panel.png',
    description:
      'Horizontal composition inspired by root systems spreading outward. Each slice is hand-selected for grain character and placed to guide the eye across the piece.',
    listedAt: '2025-10-28',
  },
  {
    id: '3',
    title: 'Rings',
    category: 'Wall Art',
    dimensions: '18 × 18 in',
    medium: 'Ash, maple, resin',
    price: 1200,
    status: 'Sold',
    image: '/images/portfolio/rings-wall-panel.png',
    description:
      'A square study in concentric growth rings. Small and large tree cookies form an abstract circular pattern finished with a smooth satin coat.',
    listedAt: '2025-10-05',
  },
  {
    id: '4',
    title: 'Lodge',
    category: 'Tables',
    dimensions: '42 × 72 in',
    medium: 'Live-edge walnut, epoxy inlay',
    price: 4800,
    status: 'Available',
    image: '/images/portfolio/lodge-dining-table.png',
    description:
      'A live-edge dining table with a mosaic inlay of tree cookies set in dark epoxy. Built for everyday use with a durable finish that highlights natural wood variation.',
    listedAt: '2025-12-18',
  },
  {
    id: '5',
    title: 'Canopy',
    category: 'Wall Art',
    dimensions: '22 × 34 in',
    medium: 'Walnut, birch, maple',
    price: 2100,
    status: 'Available',
    image: '/images/portfolio/canopy-wall-panel.png',
    description:
      'An upward branching composition of tree-ring slices that reads like light filtering through a forest canopy. Warm hardwood tones with careful spacing between each cookie.',
    listedAt: '2026-01-22',
  },
  {
    id: '6',
    title: 'Drift',
    category: 'Wall Art',
    dimensions: '36 × 24 in',
    medium: 'Mixed hardwood, dark grout',
    price: 1850,
    status: 'Sold',
    image: '/images/portfolio/drift-wall-panel.png',
    description:
      'A horizontal panel with slices arranged in a gentle flowing drift. Contrasting ring sizes and grain direction create movement across the surface.',
    listedAt: '2025-09-14',
  },
  {
    id: '7',
    title: 'Summit',
    category: 'Wall Art',
    dimensions: '20 × 20 in',
    medium: 'Ash, oak, resin',
    price: 1350,
    status: 'Available',
    image: '/images/portfolio/summit-wall-panel.png',
    description:
      'A square study built around ascending rings that suggest a mountain summit. Ash and oak slices with subtle resin accents between the growth lines.',
    listedAt: '2026-02-08',
  },
  {
    id: '8',
    title: 'Ember',
    category: 'Wall Art',
    dimensions: '16 × 24 in',
    medium: 'Cherry, walnut, resin',
    price: 1580,
    status: 'Available',
    image: '/images/portfolio/rings-wall-panel.png',
    description:
      'Warm cherry and walnut slices arranged in a compact vertical composition with a soft resin fill between the growth rings.',
    listedAt: '2026-03-04',
  },
  {
    id: '9',
    title: 'Fern',
    category: 'Wall Art',
    dimensions: '28 × 18 in',
    medium: 'Maple, birch, dark grout',
    price: 1725,
    status: 'Available',
    image: '/images/portfolio/roots-wall-panel.png',
    description:
      'A horizontal panel with light maple slices threading through darker walnut tones, finished with a satin coat.',
    listedAt: '2026-03-18',
  },
  {
    id: '10',
    title: 'Harbor',
    category: 'Wall Art',
    dimensions: '32 × 20 in',
    medium: 'Mixed hardwood, epoxy',
    price: 1890,
    status: 'Available',
    image: '/images/portfolio/drift-wall-panel.png',
    description:
      'Slices drift across the panel in layered tones of ash and oak, with subtle epoxy accents catching the light.',
    listedAt: '2026-04-02',
  },
  {
    id: '11',
    title: 'Ripple',
    category: 'Wall Art',
    dimensions: '18 × 26 in',
    medium: 'Walnut, maple, resin',
    price: 1480,
    status: 'Available',
    image: '/images/portfolio/canopy-wall-panel.png',
    description:
      'A vertical study with rings that ripple outward from a central focal slice, finished in warm natural tones.',
    listedAt: '2026-04-25',
  },
  {
    id: '12',
    title: 'Stonegate',
    category: 'Wall Art',
    dimensions: '22 × 22 in',
    medium: 'Oak, ash, resin',
    price: 1620,
    status: 'Available',
    image: '/images/portfolio/summit-wall-panel.png',
    description:
      'A square format piece with ascending ring sizes and a balanced mix of pale ash and deep oak slices.',
    listedAt: '2026-05-10',
  },
  {
    id: '13',
    title: 'Mesa',
    category: 'Tables',
    dimensions: '36 × 48 in',
    medium: 'Walnut, epoxy inlay',
    price: 3950,
    status: 'Available',
    image: '/images/portfolio/lodge-dining-table.png',
    description:
      'A compact dining table with a mosaic inlay of tree cookies set in dark epoxy — suited to smaller dining spaces.',
    listedAt: '2026-05-28',
  },
]

export function getArtworkById(id: string): Artwork | undefined {
  return artworks.find((artwork) => artwork.id === id)
}

export function getNewestAvailable(limit = 10): Artwork[] {
  return artworks
    .filter((artwork) => artwork.status === 'Available')
    .sort((a, b) => b.listedAt.localeCompare(a.listedAt))
    .slice(0, limit)
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: 0,
  }).format(price)
}

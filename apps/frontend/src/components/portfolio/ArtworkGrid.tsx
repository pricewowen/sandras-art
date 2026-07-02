import ArtworkCard from '@/components/portfolio/ArtworkCard'
import type { Artwork } from '@/types/artwork'

interface ArtworkGridProps {
  artworks: Artwork[]
  variant?: 'default' | 'grid-product'
  detailPath?: string
}

export default function ArtworkGrid({
  artworks,
  variant = 'default',
  detailPath,
}: ArtworkGridProps) {
  const gridClass =
    variant === 'grid-product'
      ? 'product-grid product-grid--uniform'
      : 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'

  return (
    <ul className={gridClass}>
      {artworks.map((artwork) => (
        <li key={artwork.id}>
          <ArtworkCard artwork={artwork} variant={variant} detailPath={detailPath} />
        </li>
      ))}
    </ul>
  )
}

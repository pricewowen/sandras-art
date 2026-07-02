import ArtworkStrip from '@/components/home/ArtworkStrip'
import type { HomeBand } from '@/components/home/homeBand'
import { homeSectionAttrs } from '@/components/home/homeBand'
import type { Artwork } from '@/types/artwork'

interface CollectionSectionProps {
  title: string
  artworks: Artwork[]
  band: HomeBand
}

export default function CollectionSection({ title, artworks, band }: CollectionSectionProps) {
  return (
    <section {...homeSectionAttrs(band)}>
      <div className="container-page">
        <ArtworkStrip artworks={artworks} title={title} />
      </div>
    </section>
  )
}

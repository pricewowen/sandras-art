import { Suspense } from 'react'
import VideoHero from '@/components/home/VideoHero'
import FeatureRow from '@/components/home/FeatureRow'
import AvailableNowSection, {
  AvailableNowSectionFallback,
} from '@/components/home/AvailableNowSection'
import CategoryCollections from '@/components/home/CategoryCollections'
import InstagramFeed from '@/components/home/InstagramFeed'
import type { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Home',
    description:
        'Handmade wood mosaic wall panels, tabletops, and custom installs by Sandra Armstrong in Calgary, Alberta. Shop available work or request a commission.',
    openGraph: {
        title: 'Sandra Armstrong',
        description:
            'Handmade wood mosaic wall panels, tabletops, and custom installs by Sandra Armstrong in Calgary, Alberta.',
        images: [{ url: '/images/brand/logo-v2.png', alt: 'Sandra Armstrong' }],
    },
}

// Marketing home at /. Composes hero, promos, shop strip, Instagram, and explore links.
export default function HomePage() {
  // Suspense streams the shop strip while the rest of the home page paints.
  return (
    <div className="home-page">
      <VideoHero
        videoSrc="/videos/hero/hero-home-loop-v3.mp4"
        title="Handcrafted wood mosaic art"
        subtitle="Handmade wood mosaic wall panels and custom installs in Calgary. Shop originals or request a piece for your space."
        primaryCta={{ href: '/portfolio', label: 'View portfolio' }}
        secondaryCta={{ href: '/shop', label: 'Shop originals' }}
        titleAs="h1"
        titleLogo
      />

      <FeatureRow
        band="light"
        subheading="Commissions"
        title="Custom work"
        image="/images/explore/explore-commissions.png"
        imageAlt="Empty custom backing board on an easel ready for a commission"
        imageHref="/commission"
        hoverLabel="Request Commission"
        href="/commission"
        ctaLabel="Request a commission"
        imagePosition="left"
      >
        <p>
          I build wall panels, tabletops, and custom installs for homes and
          spaces across Calgary and Alberta.
        </p>
        <p>
          Tell me about your space and I will help with wood, scale, and finish for your piece.
        </p>
      </FeatureRow>

      <Suspense fallback={<AvailableNowSectionFallback band="dark" />}>
        {/* getArtworks calls mapArtworksToUi, then ArtworkStrip renders with soft-fail empty states. */}
        <AvailableNowSection band="dark" />
      </Suspense>

      <FeatureRow
        band="light"
        subheading="About"
        title="Sandra Armstrong"
        image="/images/studio/artist-workbench.png"
        imageAlt="Sandra Armstrong working with wood mosaic pieces in her studio"
        imageHref="/about"
        hoverLabel="Meet Sandra"
        href="/about"
        ctaLabel="Meet Sandra"
        imagePosition="right"
      >
        <p>
          I create wood mosaic art from tree-ring cross-sections for walls,
          furniture, and installs in Calgary.
        </p>
        <p>
          Each piece starts with salvaged wood that I shape by hand into calm,
          balanced compositions.
        </p>
      </FeatureRow>

      <FeatureRow
        band="dark"
        subheading="Studio shop"
        title="Original artworks"
        image="/images/explore/explore-shop.png"
        imageAlt="Finished wood mosaic panels displayed on a studio shelf"
        imageHref="/shop"
        hoverLabel="Shop Pieces"
        href="/shop"
        ctaLabel="Shop originals"
        imagePosition="left"
      >
        <p>
          I keep original wall panels and furniture pieces ready to buy in the studio shop.
        </p>
        <p>
          Browse available work made from natural wood cross-sections when you
          want a finished piece now.
        </p>
      </FeatureRow>

      {/* fetchLiveInstagramPosts on the server with soft fail error notice. */}
      <InstagramFeed band="light" />

      {/* Static explore links only. No artwork-service fetch on this band. */}
      <CategoryCollections band="dark" />
    </div>
  )
}

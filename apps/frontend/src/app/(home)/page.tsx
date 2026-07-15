import { Suspense } from 'react'
import VideoHero from '@/components/home/VideoHero'
import HomeHero from '@/components/home/HomeHero'
import FeatureRow from '@/components/home/FeatureRow'
import AvailableNowSection, {
  AvailableNowSectionFallback,
} from '@/components/home/AvailableNowSection'
import CategoryCollections from '@/components/home/CategoryCollections'
import InstagramFeed from '@/components/home/InstagramFeed'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: {
    absolute: 'Sandra Armstrong',
  },
}

export default function HomePage() {
  return (
    <div className="home-page">
      <VideoHero
        videoSrc="/videos/hero/hero-home-loop.mp4"
        title="Handcrafted Wood Mosaic Art"
        subtitle="Handmade wood mosaic wall panels and custom installs in Calgary. Shop originals or request a piece for your space."
        primaryCta={{ href: '/portfolio', label: 'View portfolio' }}
        secondaryCta={{ href: '/shop', label: 'Shop originals' }}
        titleAs="h1"
        titleLogo
      />

      <FeatureRow
        band="light"
        subheading="Custom work"
        title="Commissions & Installations"
        image="/images/process/mosaic-assembly.png"
        imageAlt="Hands placing wood slices into a mosaic panel"
        imageHref="/commission"
        hoverLabel="Start Custom"
        href="/commission"
        ctaLabel="Request a commission"
        imagePosition="left"
      >
        <p>
          I build wall panels, tabletops, and custom installs for homes,
          offices, and hospitality across Calgary and Alberta.
        </p>
        <p>
          Tell me about your space and I&apos;ll help with wood, scale, and
          finish. Each piece is built one slice at a time in the studio.
        </p>
      </FeatureRow>

      <Suspense fallback={<AvailableNowSectionFallback band="dark" />}>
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
        ctaLabel="Find out more"
        imagePosition="right"
      >
        <p>
          I create wood mosaic art from tree-ring cross-sections. My work
          includes wall panels, furniture inlays, and custom installs in
          Calgary.
        </p>
        <p>
          Each piece starts with salvaged and sustainably sourced wood. I shape
          every slice by hand into calm, balanced compositions.
        </p>
      </FeatureRow>

      <HomeHero
        image="https://sandraartdevstorage.blob.core.windows.net/artworks/portfolio.png"
        imageAlt="Rings wood mosaic wall panel"
        subtitle="Made just for you"
        title="Commissions"
        href="/commission"
        ctaLabel="Learn more"
        height="450"
        align="center"
        titleAs="h2"
      />

      <FeatureRow
        band="dark"
        subheading="Studio shop"
        title="Original artworks"
        image="https://sandraartdevstorage.blob.core.windows.net/artworks/shop.png"
        imageAlt="Boreal wood mosaic wall panel"
        imageHref="/shop"
        hoverLabel="Shop Pieces"
        href="/shop"
        ctaLabel="Shop originals"
        imagePosition="left"
      >
        <p>
          Browse wall panels and furniture pieces built in the studio from
          natural wood cross-sections.
        </p>
      </FeatureRow>

      <InstagramFeed band="light" />

      <CategoryCollections band="dark" />
    </div>
  )
}

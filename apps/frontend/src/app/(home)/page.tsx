import VideoHero from '@/components/home/VideoHero'
import HomeHero from '@/components/home/HomeHero'
import FeatureRow from '@/components/home/FeatureRow'
import AvailableNowSection from '@/components/home/AvailableNowSection'
import CategoryCollections from '@/components/home/CategoryCollections'
import InstagramFeed from '@/components/home/InstagramFeed'

export default function HomePage() {
  return (
    <div className="home-page">
      <VideoHero
        videoSrc="/videos/hero/hero-home-loop.mp4"
        title="Handcrafted Wood Mosaic Art"
        subtitle="One of a kind wall panels and custom installations, handmade in Calgary. Shop originals or commission a piece for your space."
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
          Bespoke wall panels, tabletops, and custom installations for homes,
          offices, and hospitality spaces across Calgary and Alberta.
        </p>
        <p>
          Share your vision and I&apos;ll guide you from wood selection through
          final finish. Each piece is built one slice at a time in the studio.
        </p>
      </FeatureRow>

      <AvailableNowSection band="dark" />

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
          I create wood mosaic art from tree-ring cross-sections: wall panels,
          furniture inlays, and custom installations rooted in Calgary.
        </p>
        <p>
          Each piece begins with salvaged and sustainably sourced wood, shaped by
          hand into compositions that honour natural materials and craft.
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
        subheading="Available now"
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
          For something truly one of a kind, explore wall panels and furniture
          pieces handcrafted from natural wood cross-sections in the studio.
        </p>
      </FeatureRow>

      <InstagramFeed band="light" />

      <CategoryCollections band="dark" />
    </div>
  )
}

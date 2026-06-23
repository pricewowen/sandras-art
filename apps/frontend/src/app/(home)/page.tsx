import VideoHero from '@/components/home/VideoHero'
import HomeHero from '@/components/home/HomeHero'
import FeatureRow from '@/components/home/FeatureRow'
import CollectionSection from '@/components/home/CollectionSection'
import CategoryCollections from '@/components/home/CategoryCollections'
import InstagramFeed from '@/components/home/InstagramFeed'
import { getNewestAvailable } from '@/lib/data/artworks'

const availableArtworks = getNewestAvailable(10)

export default function HomePage() {
  return (
    <div className="home-page">
      <VideoHero
        videoSrc="/videos/hero/hero-home-loop.mp4"
        title="Handcrafted Wood Mosaic Art"
        subtitle="Natural tree-ring cross-sections, hand-arranged into patterns that celebrate growth, texture, and the warmth of wood."
        primaryCta={{ href: '/portfolio', label: 'View portfolio' }}
        secondaryCta={{ href: '/commission', label: 'Request a commission' }}
        titleAs="h1"
      />

      <FeatureRow
        band="dark"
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
          Share your vision and Sandra will guide you from wood selection through
          final finish — each piece built one slice at a time in the studio.
        </p>
      </FeatureRow>

      <CollectionSection band="light" title="Available Now" artworks={availableArtworks} />

      <FeatureRow
        band="dark"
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
          Sandra creates wood mosaic art from tree-ring cross-sections — wall
          panels, furniture inlays, and custom installations rooted in Calgary.
        </p>
        <p>
          Each piece begins with salvaged and sustainably sourced wood, shaped by
          hand into compositions that honour natural materials and craft.
        </p>
      </FeatureRow>

      <HomeHero
        image="/images/portfolio/rings-wall-panel.png"
        imageAlt="Rings wood mosaic wall panel"
        subtitle="Made just for you"
        title="Commissions"
        href="/commission"
        ctaLabel="Learn more"
        height="450"
        align="center"
        inverse
      />

      <FeatureRow
        band="light"
        subheading="Available now"
        title="Original artworks"
        image="/images/portfolio/boreal-wall-panel.png"
        imageAlt="Boreal wood mosaic wall panel"
        imageHref="/shop"
        hoverLabel="Browse Shop"
        href="/shop"
        ctaLabel="Shop originals"
        imagePosition="left"
      >
        <p>
          For something truly one of a kind, explore wall panels and furniture
          pieces handcrafted from natural wood cross-sections in the studio.
        </p>
      </FeatureRow>

      <InstagramFeed band="dark" />

      <CategoryCollections band="light" />
    </div>
  )
}

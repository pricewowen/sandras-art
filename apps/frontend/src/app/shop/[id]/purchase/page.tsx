import ArtworkNotFound from '@/components/artwork/ArtworkNotFound'
import ShopPurchaseForm from '@/components/shop/ShopPurchaseForm'
import { homeSectionAttrs } from '@/components/home/homeBand'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { getArtworkById } from '@/lib/api'
import { mapArtworkToUi } from '@/lib/mappers/artwork'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

interface ShopPurchasePageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({
  params,
}: ShopPurchasePageProps): Promise<Metadata> {
  const { id } = await params
  const artwork = await getArtworkById(id).catch(() => null)
  const title = artwork?.title?.trim() || 'Shop piece'
  return {
    title: `Purchase · ${title}`,
    description: `Complete your purchase of ${title} with Calgary pickup or drop-off.`,
  }
}

export default async function ShopPurchasePage({ params }: ShopPurchasePageProps) {
  const { id } = await params
  const { className: bandClass } = homeSectionAttrs('light')

  let apiArtwork
  try {
    apiArtwork = await getArtworkById(id)
  } catch {
    return (
      <ArtworkNotFound
        title="Could not load this piece"
        message="Try again in a moment or return to the shop."
        backHref="/shop"
        backLabel="Back to Shop"
      />
    )
  }

  if (!apiArtwork) {
    return (
      <ArtworkNotFound
        title="Piece not found"
        message="This piece may be sold, archived, or unavailable. Return to the shop to browse other work."
        backHref="/shop"
        backLabel="Back to Shop"
      />
    )
  }

  const artwork = mapArtworkToUi(apiArtwork)

  if (artwork.listingType !== 'shop') {
    redirect(`/portfolio/${id}`)
  }

  if (artwork.status !== 'Available' || artwork.price <= 0) {
    redirect(`/shop/${id}`)
  }

  return (
    <section className={bandClass}>
      <div className="container-page">
        <ScrollReveal variant="fade-up">
          <header className="page-intro">
            <p className="subheading">Shop</p>
            <h1 className="page-intro__title font-display">Complete your purchase</h1>
            <p className="page-intro__lede">
              Confirm pickup or drop-off in Calgary, then pay securely with Stripe.
            </p>
          </header>
        </ScrollReveal>

        <ScrollReveal variant="fade-up" delay={80}>
          <ShopPurchaseForm
            artworkId={artwork.id}
            artworkTitle={artwork.title}
            artworkPrice={artwork.price}
          />
        </ScrollReveal>
      </div>
    </section>
  )
}

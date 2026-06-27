import { homeSectionAttrs } from '@/components/home/homeBand'
import ShopGallery from '@/components/shop/ShopGallery'
import ScrollReveal from '@/components/ui/ScrollReveal'

export default function ShopPage() {
  const { className: bandClass } = homeSectionAttrs('light')

  return (
    <section className={`${bandClass} shop-page`}>
      <div className="container-page">
        <ScrollReveal variant="fade-up">
          <header className="page-intro">
            <p className="subheading">Available now</p>
            <h1 className="page-intro__title font-display">Shop</h1>
            <p className="page-intro__lede">
              Ready-made wall panels and furniture pieces available to purchase from the studio.
            </p>
          </header>
        </ScrollReveal>

        <ShopGallery />
      </div>
    </section>
  )
}

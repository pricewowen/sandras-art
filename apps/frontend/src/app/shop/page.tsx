import ShopGallery from '@/components/shop/ShopGallery'
import SectionHeader from '@/components/ui/SectionHeader'

export default function ShopPage() {
  return (
    <section className="section-gap">
      <div className="container-page">
        <SectionHeader
          titleAs="h1"
          title="Shop"
          description="Ready-made wall panels and furniture pieces available to purchase from the studio."
        />
        <ShopGallery />
      </div>
    </section>
  )
}

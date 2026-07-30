import { BrowseDetailLoading } from '@/components/ui/PublicPageLoading'

// RSC loading shell for /shop/[id] while getArtworkById runs.
// Shown before ArtworkListingDetailPage maps the listing and mounts BrowseDetailView.
// Purchase checkout hop is a separate route (/purchase). This skeleton is detail only.
export default function ShopDetailLoading() {
  return <BrowseDetailLoading />
}

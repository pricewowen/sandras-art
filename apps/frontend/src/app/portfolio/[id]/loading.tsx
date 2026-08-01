import { BrowseDetailLoading } from '@/components/ui/PublicPageLoading'

// RSC loading shell for /portfolio/[id] while getArtworkById runs.
// Shown before ArtworkListingDetailPage maps the listing and mounts BrowseDetailView.
// Portfolio detail has no purchase checkout hop. Commission CTA only after load.
export default function PortfolioDetailLoading() {
  return <BrowseDetailLoading />
}

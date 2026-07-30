import { PublicPageLoading } from '@/components/ui/PublicPageLoading'

// RSC loading shell for /about while the marketing page streams.
// Static marketing only. No artwork-service or auth fetch on this route.
// Copy mirrors page.tsx hero strings so the swap after stream does not jump.
export default function AboutLoading() {
  return (
    <PublicPageLoading
      subheading="Sandra Armstrong"
      title="About me"
      lede="One-of-a-kind wall panels, furniture inlays, and custom installs."
    />
  )
}

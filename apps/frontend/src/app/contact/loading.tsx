import { PublicPageLoading } from '@/components/ui/PublicPageLoading'

// RSC loading shell for /contact while the marketing page streams.
// Contact values and map embed live in page.tsx after this shell clears.
// Copy mirrors the contact hero so streamed content replaces this without a layout jump.
export default function ContactLoading() {
  return (
    <PublicPageLoading
      subheading="Get in touch"
      title="Contact"
      lede="Ask about commissions, shop pieces, or studio visits."
    />
  )
}

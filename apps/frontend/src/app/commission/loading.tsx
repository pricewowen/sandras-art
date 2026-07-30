import { PublicPageLoading } from '@/components/ui/PublicPageLoading'

// RSC loading shell for /commission while the form page streams.
// Real create hop lives in CommissionForm after validate and map through the gateway.
// Copy mirrors the commission page hero so streamed content replaces this without a layout jump.
export default function CommissionLoading() {
  return (
    <PublicPageLoading
      subheading="Custom work"
      title="Request a commission"
      lede="Tell me about your piece. A few steps to start the conversation."
    />
  )
}

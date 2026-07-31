// Shared layout for Stripe checkout success and cancel return pages.
// ShopPurchaseForm or commission checkout redirects to Stripe Hosted Checkout.
// Stripe then returns here via success_url or cancel_url with soft confirming or cancel copy.
// These pages do not call the API. Paid status is set by the Stripe webhook on the server.
import { homeSectionAttrs } from '@/components/home/homeBand'
import Link from 'next/link'
import type { ReactNode } from 'react'

type CheckoutResultShellProps = {
  eyebrow: string
  title: string
  // Soft messaging. Success says confirming. Cancel says no charge was made.
  lede: string
  // Optional extra body under the lede, such as a receipt tip.
  children?: ReactNode
  // Primary CTA destination. Often /account/orders or the shop piece URL.
  primaryHref: string
  primaryLabel: string
  secondaryHref?: string
  secondaryLabel?: string
}

/**
 * Left-aligned intro plus text-link actions after a Stripe redirect.
 * Success and cancel routes pass different soft copy and primary destinations.
 */
export default function CheckoutResultShell({
  eyebrow,
  title,
  lede,
  children,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
}: CheckoutResultShellProps) {
  // Light home band keeps checkout result pages aligned with marketing chrome.
  const { className: bandClass } = homeSectionAttrs('light')

  return (
    <section className={`${bandClass} section-gap checkout-result`}>
      <div className="container-page">
        <div className="page-intro">
          <p className="subheading">{eyebrow}</p>
          <h1 className="page-intro__title font-display">{title}</h1>
          <p className="page-intro__lede">{lede}</p>

          {children ? <div className="checkout-result__body">{children}</div> : null}

          {/* Primary link usually goes to orders or back to the piece. Secondary is optional. */}
          <div className="browse-empty__actions">
            <Link href={primaryHref} className="browse-empty__action">
              {primaryLabel}
            </Link>
            {secondaryHref && secondaryLabel ? (
              <Link href={secondaryHref} className="browse-empty__action">
                {secondaryLabel}
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}

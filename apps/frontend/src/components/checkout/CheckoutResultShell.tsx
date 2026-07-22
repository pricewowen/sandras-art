import { Button } from '@/components/ui/Button'
import { homeSectionAttrs } from '@/components/home/homeBand'
import type { ReactNode } from 'react'

type CheckoutResultShellProps = {
  eyebrow: string
  title: string
  lede: string
  children?: ReactNode
  primaryHref: string
  primaryLabel: string
  secondaryHref?: string
  secondaryLabel?: string
}

/**
 * Full-bleed light band + constrained intro — same shell as account/commission pages.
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
  const { className: bandClass } = homeSectionAttrs('light')

  return (
    <section className={`${bandClass} checkout-result`}>
      <div className="container-page page-intro checkout-result__inner">
        <p className="subheading">{eyebrow}</p>
        <h1 className="page-intro__title font-display">{title}</h1>
        <p className="page-intro__lede checkout-result__lede">{lede}</p>

        {children ? <div className="checkout-result__body">{children}</div> : null}

        <div className="checkout-result__actions">
          <Button href={primaryHref} className="checkout-result__cta">
            {primaryLabel}
          </Button>
          {secondaryHref && secondaryLabel ? (
            <Button href={secondaryHref} variant="secondary" className="checkout-result__cta">
              {secondaryLabel}
            </Button>
          ) : null}
        </div>
      </div>
    </section>
  )
}

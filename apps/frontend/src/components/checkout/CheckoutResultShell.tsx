import { homeSectionAttrs } from '@/components/home/homeBand'
import Link from 'next/link'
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

/** Same left-aligned intro + text-link actions as the site not-found page. */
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
    <section className={`${bandClass} section-gap checkout-result`}>
      <div className="container-page">
        <div className="page-intro">
          <p className="subheading">{eyebrow}</p>
          <h1 className="page-intro__title font-display">{title}</h1>
          <p className="page-intro__lede">{lede}</p>

          {children ? <div className="checkout-result__body">{children}</div> : null}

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

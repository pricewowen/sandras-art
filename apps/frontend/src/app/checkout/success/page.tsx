'use client'

import CheckoutResultShell from '@/components/checkout/CheckoutResultShell'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

function CheckoutSuccessContent() {
  const params = useSearchParams()
  const reference = params.get('reference')?.trim() || ''
  const pieceHref = reference ? `/shop/${encodeURIComponent(reference)}` : '/shop'

  return (
    <CheckoutResultShell
      eyebrow="Checkout"
      title="Thanks — checking with Stripe"
      lede="Stripe sent you back here after Checkout. This page is not proof that payment or the order is final. We are confirming with Stripe; Sandra will follow up by email when fulfillment is ready. Linked orders may show under Your orders after processing."
      primaryHref="/account/orders"
      primaryLabel="View your orders"
      secondaryHref={pieceHref}
      secondaryLabel={reference ? 'Back to this piece' : 'Back to the shop'}
    >
      {reference ? (
        <p className="checkout-result__meta" aria-live="polite">
          Reference {reference}
        </p>
      ) : null}
    </CheckoutResultShell>
  )
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <CheckoutResultShell
          eyebrow="Checkout"
          title="Thanks — checking with Stripe"
          lede="Loading…"
          primaryHref="/shop"
          primaryLabel="Back to the shop"
        />
      }
    >
      <CheckoutSuccessContent />
    </Suspense>
  )
}

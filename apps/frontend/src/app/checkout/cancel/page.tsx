'use client'

import CheckoutResultShell from '@/components/checkout/CheckoutResultShell'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

function CheckoutCancelContent() {
  const params = useSearchParams()
  const reference = params.get('reference')?.trim() || ''
  const pieceHref = reference ? `/shop/${encodeURIComponent(reference)}` : '/shop'

  return (
    <CheckoutResultShell
      eyebrow="Checkout"
      title="Checkout cancelled"
      lede="No charge went through. Return to the piece when you are ready to try again."
      primaryHref={pieceHref}
      primaryLabel={reference ? 'Return to this piece' : 'Back to the shop'}
      secondaryHref="/shop"
      secondaryLabel="Browse the shop"
    >
      {reference ? (
        <p className="checkout-result__meta" aria-live="polite">
          Reference {reference}
        </p>
      ) : null}
    </CheckoutResultShell>
  )
}

export default function CheckoutCancelPage() {
  return (
    <Suspense
      fallback={
        <CheckoutResultShell
          eyebrow="Checkout"
          title="Checkout cancelled"
          lede="Loading…"
          primaryHref="/shop"
          primaryLabel="Back to the shop"
        />
      }
    >
      <CheckoutCancelContent />
    </Suspense>
  )
}

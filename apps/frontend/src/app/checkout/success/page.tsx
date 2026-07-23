'use client'

// Stripe success return URL. Payment confirmation happens server-side after redirect.
import CheckoutResultShell from '@/components/checkout/CheckoutResultShell'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

function CheckoutSuccessContent() {
  const params = useSearchParams()
  // Optional artwork id from query string for back link to the piece.
  const id = params.get('id')?.trim() || ''
  const pieceHref = id ? `/shop/${encodeURIComponent(id)}` : '/shop'

  return (
    <CheckoutResultShell
      eyebrow="Checkout"
      title="Confirming your payment"
      lede="Thanks. We're confirming your payment and will email you when pickup or drop-off is ready."
      primaryHref="/account/orders"
      primaryLabel="View your orders"
      secondaryHref={pieceHref}
      secondaryLabel={id ? 'Back to this piece' : 'Back to the shop'}
    />
  )
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <CheckoutResultShell
          eyebrow="Checkout"
          title="Confirming your payment"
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

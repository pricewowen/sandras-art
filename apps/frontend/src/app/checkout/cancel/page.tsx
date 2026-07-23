'use client'

// Stripe cancel return URL. No charge when the customer leaves hosted checkout.
import CheckoutResultShell from '@/components/checkout/CheckoutResultShell'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

function CheckoutCancelContent() {
  const params = useSearchParams()
  // Optional artwork id from query string for return link to the piece.
  const id = params.get('id')?.trim() || ''
  const pieceHref = id ? `/shop/${encodeURIComponent(id)}` : '/shop'

  return (
    <CheckoutResultShell
      eyebrow="Checkout"
      title="Checkout cancelled"
      lede="No charge was made. Return to the piece when you're ready."
      primaryHref={pieceHref}
      primaryLabel={id ? 'Return to this piece' : 'Back to the shop'}
      secondaryHref="/shop"
      secondaryLabel="Browse the shop"
    />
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

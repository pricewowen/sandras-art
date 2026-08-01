'use client'

// Stripe success return URL. Browser lands here after Checkout completes.
// Data hop: pay, then Stripe, then success_url here. Webhook marks paid on the server.
// Soft confirming copy only. This page does not call the API or set paidAt.
import CheckoutResultShell from '@/components/checkout/CheckoutResultShell'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

function CheckoutSuccessContent() {
  const params = useSearchParams()
  // Optional artwork id from query string for back link to the piece.
  const id = params.get('id')?.trim() || ''
  // Encode so the shop detail route receives a safe path segment.
  const pieceHref = id ? `/shop/${encodeURIComponent(id)}` : '/shop'

  // Soft confirming messaging. Paid status becomes true after the Stripe webhook runs.
  // Primary link goes to /account/orders. Guests without a JWT hit the account auth gate.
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

// Suspense wraps useSearchParams so the success URL can be read on the client.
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

'use client'

// Stripe success return URL. Browser lands here after Checkout completes.
// Data hop: pay, then Stripe, then success_url here. Webhook marks paid on the server.
// Soft confirming copy only. This page does not call the API or set paidAt.
import CheckoutResultShell from '@/components/checkout/CheckoutResultShell'
import { useAuth } from '@/hooks/useAuth'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

function CheckoutSuccessContent() {
  const params = useSearchParams()
  const { authenticated } = useAuth()
  // Optional artwork id from query string for back link to the piece.
  const id = params.get('id')?.trim() || ''
  // Encode so the shop detail route receives a safe path segment.
  const pieceHref = id ? `/shop/${encodeURIComponent(id)}` : '/shop'

  // Primary stays on the shop so guests never hit the /account/orders auth gate.
  // Signed-in customers get View your orders as the secondary link once session hydrates.
  const primaryHref = pieceHref
  const primaryLabel = id ? 'Back to this piece' : 'Back to the shop'
  const secondaryHref = authenticated ? '/account/orders' : '/sign-in'
  const secondaryLabel = authenticated
    ? 'View your orders'
    : 'Sign in to track orders'

  // Soft confirming messaging. Paid status becomes true after the Stripe webhook runs.
  return (
    <CheckoutResultShell
      eyebrow="Checkout"
      title="Confirming your payment"
      lede="Thanks. We're confirming your payment and will email you when pickup or drop-off is ready."
      primaryHref={primaryHref}
      primaryLabel={primaryLabel}
      secondaryHref={secondaryHref}
      secondaryLabel={secondaryLabel}
    >
      <p>
        Check the inbox for the email used at checkout for your order confirmation
        and tracking link. Guests use that link; signed-in shoppers can also open
        Account → Orders after the webhook creates the order.
      </p>
    </CheckoutResultShell>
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

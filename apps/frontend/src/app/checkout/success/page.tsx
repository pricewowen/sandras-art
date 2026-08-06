'use client'

// Stripe success return URL. Browser lands here after Checkout completes.
// Shop and commission share this path. Branch copy when ?id= looks like SR… (request code).
// Soft confirming copy only. This page does not call the API or set paidAt.
import CheckoutResultShell from '@/components/checkout/CheckoutResultShell'
import { useAuth } from '@/hooks/useAuth'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

// Same shape as PublicRefCodes.looksLikeRequestCode (SR + 11 hex).
function looksLikeRequestCode(value: string): boolean {
  return /^SR[0-9A-Fa-f]{11}$/.test(value.trim())
}

function CheckoutSuccessContent() {
  const params = useSearchParams()
  const { authenticated } = useAuth()
  const id = params.get('id')?.trim() || ''
  const isCommission = id.length > 0 && looksLikeRequestCode(id)

  if (isCommission) {
    const secondaryHref = authenticated ? '/account/commissions' : '/sign-in'
    const secondaryLabel = authenticated
      ? 'View your requests'
      : 'Sign in to track requests'
    const primaryHref = authenticated
      ? `/account/commissions/${encodeURIComponent(id)}`
      : '/commission'
    const primaryLabel = authenticated ? 'Back to this request' : 'Back to commissions'

    return (
      <CheckoutResultShell
        eyebrow="Commission"
        title="Confirming your payment"
        lede="Thanks. We're confirming your commission payment and will email you with next steps."
        primaryHref={primaryHref}
        primaryLabel={primaryLabel}
        secondaryHref={secondaryHref}
        secondaryLabel={secondaryLabel}
      >
        <p>
          Check the inbox for the email used at checkout for your payment confirmation
          and tracking link. Guests use that link; signed-in customers can also open
          Account → Commissions after the webhook updates the request.
        </p>
      </CheckoutResultShell>
    )
  }

  // Optional artwork id from query string for back link to the piece.
  const pieceHref = id ? `/shop/${encodeURIComponent(id)}` : '/shop'
  const primaryHref = pieceHref
  const primaryLabel = id ? 'Back to this piece' : 'Back to the shop'
  const secondaryHref = authenticated ? '/account/orders' : '/sign-in'
  const secondaryLabel = authenticated
    ? 'View your orders'
    : 'Sign in to track orders'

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

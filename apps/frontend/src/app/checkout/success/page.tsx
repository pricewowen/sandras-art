'use client'

import CheckoutResultShell from '@/components/checkout/CheckoutResultShell'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

function CheckoutSuccessContent() {
  const params = useSearchParams()
  const id = params.get('id')?.trim() || ''
  const pieceHref = id ? `/shop/${encodeURIComponent(id)}` : '/shop'

  return (
    <CheckoutResultShell
      eyebrow="Checkout"
      title="Thanks. Payment is confirming"
      lede="This is not a receipt. You will receive an email when fulfillment begins. Your order will appear under Orders after processing."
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
          title="Thanks. Payment is confirming"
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

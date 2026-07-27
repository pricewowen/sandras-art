import type { Metadata } from 'next'
import { publicPageMetadata } from '@/lib/seo/siteMetadata'

/**
 * Layout for Stripe success return at /checkout/success.
 * Confirming copy and order link live in page.tsx.
 */
export const metadata: Metadata = publicPageMetadata({
  title: 'Payment successful',
  description: 'Your payment was received. You can view order details in your account.',
  path: '/checkout/success',
  noIndex: true,
})

// Passthrough layout. Success page owns the confirming copy and order link.
export default function CheckoutSuccessLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Public route. No auth gate. Paid status is set by the Stripe webhook, not this layout.
  return children
}

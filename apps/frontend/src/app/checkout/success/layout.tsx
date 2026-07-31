import type { Metadata } from 'next'
import { publicPageMetadata } from '@/lib/seo/siteMetadata'

/**
 * Layout for Stripe success return at /checkout/success.
 * Soft confirming copy and order link live in page.tsx.
 * Paid status is set by the Stripe webhook on the server, not by this layout.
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
  // Public route. No auth gate. Guests who open /account/orders next hit the account JWT gate.
  return children
}

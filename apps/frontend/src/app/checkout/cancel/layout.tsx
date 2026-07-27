import type { Metadata } from 'next'
import { publicPageMetadata } from '@/lib/seo/siteMetadata'

/**
 * Layout for Stripe cancel return at /checkout/cancel.
 * Result UI and query-string artwork id live in page.tsx.
 */
export const metadata: Metadata = publicPageMetadata({
  title: 'Checkout cancelled',
  description: 'Checkout was cancelled. Your card was not charged.',
  path: '/checkout/cancel',
  noIndex: true,
})

// Passthrough layout. Cancel page owns the result UI and query-string artwork id.
export default function CheckoutCancelLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

import type { Metadata } from 'next'

/**
 * Layout for /confirm-email-change.
 * Sets the document title only. Token handling, api.ts confirm, JWT refresh, and redirect live in page.tsx.
 */
export const metadata: Metadata = {
  title: 'Confirm email change',
}

// Pass-through layout. No extra chrome beyond the root layout.
export default function ConfirmEmailChangeLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Public token page. Account layout does not wrap this route.
  return children
}

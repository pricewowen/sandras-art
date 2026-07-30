import type { Metadata } from 'next'

/**
 * Layout for /confirm-email-change.
 * Sets the document title only. Token handling, /api/auth/confirm-email-change, HttpOnly cookie, and redirect live in page.tsx.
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
  // Public token page. Account layout and AuthGate do not wrap this route.
  return children
}

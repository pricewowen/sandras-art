import type { Metadata } from 'next'

/**
 * Layout for /verify-email.
 * Sets the document title only. Token handling, /api/auth/verify-email, HttpOnly cookie, and redirect live in page.tsx.
 */
export const metadata: Metadata = {
  title: 'Verify email',
}

// Pass-through layout. No extra chrome beyond the root layout.
export default function VerifyEmailLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Public token page opened from the signup verification email. AuthGate does not wrap this.
  return children
}

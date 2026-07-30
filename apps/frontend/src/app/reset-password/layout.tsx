import type { Metadata } from 'next'

/**
 * Layout for /reset-password.
 * Sets the document title only. Token plus new password form, api.ts reset, and sign-in redirect live in page.tsx.
 */
export const metadata: Metadata = {
  title: 'Reset password',
}

// Pass-through layout. No extra chrome beyond the root layout.
export default function ResetPasswordLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Public token page opened from the forgot-password email link. AuthGate does not wrap this.
  return children
}

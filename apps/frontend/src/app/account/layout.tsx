import AuthGate from '@/components/auth/AuthGate'

// Shared shell for /account/* (Server Component).
// Middleware already allowed the first paint from the HttpOnly jwt cookie on the Edge.
// AuthGate re-checks live session via /api/auth/session (BFF, not browser Bearer) and handles logout without a full reload.
// CUSTOMER role only. Admin sessions are sent back to /sign-in so desk accounts stay out of customer pages.
export default function AccountLayout({ children }: { children: React.ReactNode }) {
  // Children still paint during the live check. AuthGate only redirects when the session fails.
  return <AuthGate require="CUSTOMER">{children}</AuthGate>
}

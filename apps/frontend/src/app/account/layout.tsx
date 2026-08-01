import AuthGate from '@/components/auth/AuthGate'

// Shared shell for /account/* (Server Component).
// Middleware already allowed the first paint from the HttpOnly jwt cookie on the Edge.
// AuthGate re-checks live session via /api/auth/session (BFF, not browser Bearer) and handles logout without a full reload.
// CUSTOMER role only. Soft-fail and intentional sign-out land on home (POST_LOGOUT_PATH).
export default function AccountLayout({ children }: { children: React.ReactNode }) {
  // Children still paint during the live check. AuthGate only redirects when the session fails.
  return <AuthGate require="CUSTOMER">{children}</AuthGate>
}

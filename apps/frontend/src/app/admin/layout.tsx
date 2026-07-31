import AdminShell from '@/components/admin/AdminShell'
import AuthGate from '@/components/auth/AuthGate'

// Root admin layout (Server Component). Wraps every /admin/* segment below.
// First paint: middleware.ts decodes the HttpOnly jwt cookie on the Edge only.
// Live check: AuthGate require=ADMIN calls GET /api/auth/session (BFF then gateway /auth/me).
// AuthGate soft-fails to signed-out when the session BFF is unreachable, then replaces to /sign-in.
// Children still render during the live check. Middleware already allowed the first paint.
// AdminShell is desk chrome only. It does not re-check JWT or call the BFF.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate require="ADMIN">
      <AdminShell>{children}</AdminShell>
    </AuthGate>
  )
}

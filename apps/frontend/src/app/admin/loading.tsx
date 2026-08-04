import { AdminDashboardSkeleton } from '@/components/admin/AdminDeskSkeletons'

// Next.js RSC loading UI for any admin segment while the page tree streams.
// Shown under AuthGate and AdminShell from /admin/layout.tsx, not instead of them.
// Card-matching dashboard grid (no fake page title) while the route settles.
// Does not fetch. Desk pages own BFF loads and soft-fail or clear-session handling.
export default function AdminLoading() {
  return (
    <div className="admin-dash">
      <AdminDashboardSkeleton />
    </div>
  )
}

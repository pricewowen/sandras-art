import { AdminDeskLoading } from '@/components/admin/AdminDeskLoadState'

// Next.js RSC loading UI for any admin segment while the page tree streams.
// Shown under AuthGate and AdminShell from /admin/layout.tsx, not instead of them.
// Does not fetch. Desk pages own BFF loads and soft-fail or clear-session handling.
export default function AdminLoading() {
  return (
    <div className="admin-dash">
      <AdminDeskLoading />
    </div>
  )
}

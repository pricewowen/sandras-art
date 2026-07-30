import AdminCommissionDetailView from '@/components/admin/AdminCommissionDetailView'

// Commission detail. Accept with CAD offer + message, or decline with message only.
// Data hop: validate then ConfirmDialog then sendCommissionOffer or updateCommissionStatus Reject via BFF.
// Claim hop: first successful update assigns the viewer. Unassign returns the request to the inbox.
// AuthGate already required ADMIN. Soft-fail vs clearSession for loads lives in AdminCommissionDetailView.
export default function AdminCommissionDetailPage() {
  // Thin shell. Client view owns load and the offer or decline decision flow through /api/v1.
  return <AdminCommissionDetailView />
}

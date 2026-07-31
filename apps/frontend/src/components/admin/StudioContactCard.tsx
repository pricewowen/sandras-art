'use client'

// Customer-facing studio contact when a request or order is claimed by an admin.
// Reads assignedAdmin fields only. No BFF or gateway call from this card.
// Claim or assignment is set when an admin updates the row. Unassign clears these fields again.
import {
  AdminMetaList,
  AdminResourceCard,
  type AdminMetaItem,
} from '@/components/admin/AdminResourceDetail'
import {
  assignedAdminName,
  isAssigned,
  type AssignedAdminFields,
} from '@/lib/admin'

type StudioContactCardProps = {
  // Commission or order row that may carry claim fields after an admin update.
  row: AssignedAdminFields
}

export default function StudioContactCard({ row }: StudioContactCardProps) {
  // Hide entirely until an admin has claimed the request or order.
  if (!isAssigned(row)) return null

  const name = assignedAdminName(row)
  const email = row.assignedAdminEmail?.trim() ?? ''
  // Name and mailto email become the only meta rows shown to the customer.
  const items: AdminMetaItem[] = [
    { label: 'Name', value: name || 'Studio' },
    {
      label: 'Email',
      // Placeholder when claim has a name but no email on the row.
      value: email ? <a href={`mailto:${email}`}>{email}</a> : '—',
    },
  ]

  return (
    <AdminResourceCard
      title="Studio contact"
      description="They’ll contact you from this email."
    >
      <AdminMetaList items={items} />
    </AdminResourceCard>
  )
}

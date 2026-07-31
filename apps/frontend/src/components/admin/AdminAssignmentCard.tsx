'use client'

// Admin aside card for claim status and unassign action.
// Claim happens when an admin updates the commission or order. This card only shows and clears assignment.
// Data hop: ConfirmDialog then parent onUnassign then unassignCommission or unassignOrder through BFF then gateway then service then DB.
// viewerEmail comes from the BFF session via useAuth. It decides Assigned to you vs another admin.
import {
  AdminMetaList,
  AdminResourceCard,
  type AdminMetaItem,
} from '@/components/admin/AdminResourceDetail'
import { Button } from '@/components/ui/Button'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import {
  assignedAdminName,
  isAssigned,
  isAssignedToEmail,
  type AssignedAdminFields,
} from '@/lib/admin'
import { useState } from 'react'

type AdminAssignmentCardProps = {
  // Commission or order row that carries assignedAdmin fields.
  row: AssignedAdminFields
  // JWT email from the BFF session used to decide Assigned to you vs another admin.
  viewerEmail: string | null
  // True when viewer owns the claim or is super admin.
  canUnassign: boolean
  // Shown in the unassign confirm copy (e.g. order or request number).
  resourceLabel: string
  // Disables the button while the parent PATCH is in flight.
  busy?: boolean
  // Parent runs unassignCommission or unassignOrder through BFF then refreshes local state.
  onUnassign: () => void | Promise<void>
}

export default function AdminAssignmentCard({
  row,
  viewerEmail,
  canUnassign,
  resourceLabel,
  busy = false,
  onUnassign,
}: AdminAssignmentCardProps) {
  // Confirm dialog stays closed until Unassign is clicked.
  const [confirmOpen, setConfirmOpen] = useState(false)
  const assigned = isAssigned(row)
  const mine = isAssignedToEmail(row, viewerEmail)
  const name = assignedAdminName(row)
  const email = row.assignedAdminEmail?.trim() ?? ''

  // Status label becomes Unassigned, Assigned to you, or Assigned to name.
  let statusLabel = 'Unassigned'
  if (assigned) {
    statusLabel = mine ? 'Assigned to you' : `Assigned to ${name || 'another admin'}`
  }

  const items: AdminMetaItem[] = [
    { label: 'Status', value: statusLabel },
  ]
  // Mailto link only when a claimed admin email is present.
  if (assigned && email) {
    items.push({
      label: 'Email',
      value: <a href={`mailto:${email}`}>{email}</a>,
    })
  }

  return (
    <>
      <AdminResourceCard
        title="Assignment"
        description={
          assigned
            ? 'Only the assigned admin can update this. Unassign to return it to the inbox.'
            : 'Updating this will assign it to you.'
        }
        footer={
          canUnassign ? (
            // Opens confirm before parent onUnassign runs the gateway unassign call.
            <Button
              type="button"
              variant="secondary"
              className="studio-form__submit"
              disabled={busy}
              onClick={() => setConfirmOpen(true)}
            >
              {busy ? 'Unassigning…' : 'Unassign'}
            </Button>
          ) : null
        }
      >
        <AdminMetaList items={items} />
      </AdminResourceCard>

      <ConfirmDialog
        open={confirmOpen}
        title="Unassign this?"
        confirmLabel="Unassign"
        cancelLabel="Keep assigned"
        danger
        busy={busy}
        onCancel={() => {
          // Ignore cancel clicks while the unassign PATCH is busy.
          if (!busy) setConfirmOpen(false)
        }}
        onConfirm={() => {
          if (busy) return
          // Parent promise settles then the dialog closes either way.
          void Promise.resolve(onUnassign()).finally(() => {
            setConfirmOpen(false)
          })
        }}
      >
        <p>
          Return {resourceLabel} to the shared inbox. Another admin can claim it by
          updating it.
        </p>
      </ConfirmDialog>
    </>
  )
}

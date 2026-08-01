// Read-only account snapshot for Account settings.
// Matches the users desk Details card (AdminMetaList), not disabled form inputs.
// Parent passes the last loaded or saved profile so mid-edit Settings values do not leak here.
// Meta pairs at ≥640px: first/last, email/phone, type/status, then address for customers.
import {
  AdminMetaList,
  AdminResourceCard,
  type AdminMetaItem,
} from '@/components/admin/AdminResourceDetail'
import { formatPhoneNumber } from '@/lib/format'
import { useMemo } from 'react'

export type AccountDetailsSnapshot = {
  accountType: string
  // Signed-in users always load as enabled; disabled accounts cannot reach settings.
  accountStatus: string
  email: string
  firstName: string
  lastName: string
  phone: string
  // Customer-only. Omitted from the list when admin is true.
  addressLine1?: string
  addressLine2?: string
  admin: boolean
}

type AccountDetailsCardProps = {
  details: AccountDetailsSnapshot
}

function displayOrDash(value: string | null | undefined): string {
  const trimmed = value?.trim() ?? ''
  return trimmed || '—'
}

export default function AccountDetailsCard({ details }: AccountDetailsCardProps) {
  // Order pairs into 2-col rows via admin-resource__card-body meta grid.
  // Address sits above account type/status for customers.
  const items: AdminMetaItem[] = useMemo(() => {
    const rows: AdminMetaItem[] = [
      { label: 'First name', value: displayOrDash(details.firstName) },
      { label: 'Last name', value: displayOrDash(details.lastName) },
      { label: 'Email', value: displayOrDash(details.email) },
      {
        label: 'Phone',
        value: details.phone?.trim()
          ? formatPhoneNumber(details.phone)
          : '—',
      },
    ]
    if (!details.admin) {
      rows.push(
        { label: 'Address line 1', value: displayOrDash(details.addressLine1) },
        { label: 'Address line 2', value: displayOrDash(details.addressLine2) },
      )
    }
    rows.push(
      { label: 'Account type', value: displayOrDash(details.accountType) },
      { label: 'Account status', value: displayOrDash(details.accountStatus) },
    )
    return rows
  }, [details])

  return (
    <div className="account-settings-card account-settings-card--details">
      <AdminResourceCard
        subheading="Details"
        title="Your details"
        description="What’s on file for your account."
      >
        <AdminMetaList items={items} />
      </AdminResourceCard>
    </div>
  )
}

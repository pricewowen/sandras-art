// Shared label plus pip badge for desk rows and detail headers.
// Admin variants use desk wording. Customer variants use account-facing labels.
// Status strings come from commission-service or order-service via the BFF and gateway DTO.
// This component only maps those strings to pip kind and display label. No API call.
import {
  AdminStatusPip,
  type AdminStatusPipKind,
} from '@/components/admin/AdminStatusPip'
import {
  commissionStatusLabel,
  commissionStatusPip,
  customerCommissionStatusLabel,
} from '@/lib/status'
import {
  customerOrderStatusLabel,
  orderStatusLabel,
  orderStatusPip,
} from '@/lib/status'

type AdminStatusBadgeProps = {
  label: string
  // Pip kind maps gateway status strings to desk visual language.
  pip: AdminStatusPipKind
  // Large variant for detail page title rows.
  large?: boolean
  className?: string
}

// Label plus geometric pip used on desk rows and detail headers.
export function AdminStatusBadge({
  label,
  pip,
  large = false,
  className,
}: AdminStatusBadgeProps) {
  const classes = [
    'admin-status-badge',
    large ? 'admin-status-badge--lg' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <span className={classes}>
      <AdminStatusPip kind={pip} />
      {label}
    </span>
  )
}

export function CommissionStatusBadge({
  status,
  large,
  className,
}: {
  status?: string | null
  large?: boolean
  className?: string
}) {
  // commissionStatus helpers turn gateway status into label and pip kind.
  return (
    <AdminStatusBadge
      label={commissionStatusLabel(status)}
      pip={commissionStatusPip(status)}
      large={large}
      className={className}
    />
  )
}

/** Account desk badge with customer-facing commission labels. */
export function CustomerCommissionStatusBadge({
  status,
  large,
  className,
}: {
  status?: string | null
  large?: boolean
  className?: string
}) {
  // Same pip mapping as admin. Label copy differs for the customer account UI.
  return (
    <AdminStatusBadge
      label={customerCommissionStatusLabel(status)}
      pip={commissionStatusPip(status)}
      large={large}
      className={className}
    />
  )
}

export function OrderStatusBadge({
  status,
  large,
  className,
}: {
  status?: string | null
  large?: boolean
  className?: string
}) {
  // orderStatus helpers mirror commission mapping for shop fulfillment states.
  return (
    <AdminStatusBadge
      label={orderStatusLabel(status)}
      pip={orderStatusPip(status)}
      large={large}
      className={className}
    />
  )
}

/** Account desk badge with customer-facing order labels. */
export function CustomerOrderStatusBadge({
  status,
  large,
  className,
}: {
  status?: string | null
  large?: boolean
  className?: string
}) {
  // Same pip mapping as admin. Label copy differs for the customer account UI.
  return (
    <AdminStatusBadge
      label={customerOrderStatusLabel(status)}
      pip={orderStatusPip(status)}
      large={large}
      className={className}
    />
  )
}

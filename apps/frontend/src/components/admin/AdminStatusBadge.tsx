import {
  AdminStatusPip,
  type AdminStatusPipKind,
} from '@/components/admin/AdminStatusPip'
import {
  commissionStatusLabel,
  commissionStatusPip,
} from '@/lib/commissionStatus'
import { orderStatusLabel, orderStatusPip } from '@/lib/orderStatus'

type AdminStatusBadgeProps = {
  label: string
  pip: AdminStatusPipKind
  large?: boolean
  className?: string
}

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
  return (
    <AdminStatusBadge
      label={commissionStatusLabel(status)}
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
  return (
    <AdminStatusBadge
      label={orderStatusLabel(status)}
      pip={orderStatusPip(status)}
      large={large}
      className={className}
    />
  )
}

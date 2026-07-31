// Small SVG status marks for commission, order, and listing desk rows.
// Kind becomes incomplete circle, partial half fill, complete check, or cancelled X.
// Parents map gateway status strings to kind before rendering. No BFF or API call here.
export type AdminStatusPipKind =
  | 'incomplete'
  | 'partial'
  | 'complete'
  | 'cancelled'

type AdminStatusPipProps = {
  kind: AdminStatusPipKind
  className?: string
}

export function AdminStatusPip({ kind, className }: AdminStatusPipProps) {
  const cls = ['admin-status-pip', className].filter(Boolean).join(' ')

  // Kind picks which mark renders for incomplete, partial, complete, or cancelled.
  switch (kind) {
    case 'partial':
      return <PartialPip className={cls} />
    case 'complete':
      return <CompletePip className={cls} />
    case 'cancelled':
      return <CancelledPip className={cls} />
    default:
      return <IncompletePip className={cls} />
  }
}

function IncompletePip({ className }: { className: string }) {
  // Open circle means new or not yet fulfilled.
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      width="16"
      height="16"
      aria-hidden
    >
      <circle
        cx="8"
        cy="8"
        r="6.25"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  )
}

function PartialPip({ className }: { className: string }) {
  // Half fill means in progress such as Processing order.
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      width="16"
      height="16"
      aria-hidden
    >
      <circle
        cx="8"
        cy="8"
        r="6.25"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      {/* Left half fill */}
      <path
        d="M8 2.75a5.25 5.25 0 0 0 0 10.5Z"
        fill="currentColor"
      />
    </svg>
  )
}

function CompletePip({ className }: { className: string }) {
  // Filled circle with check means done or Listed shop piece.
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      width="16"
      height="16"
      aria-hidden
    >
      <circle cx="8" cy="8" r="8" fill="currentColor" />
      <path
        d="M4.15 8.15 6.9 10.85 11.85 5.25"
        fill="none"
        stroke="var(--color-surface)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CancelledPip({ className }: { className: string }) {
  // X mark means closed commission or cancelled order.
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      width="16"
      height="16"
      aria-hidden
    >
      <circle cx="8" cy="8" r="8" fill="currentColor" />
      <path
        d="M5.1 5.1 10.9 10.9 M10.9 5.1 5.1 10.9"
        fill="none"
        stroke="var(--color-surface)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

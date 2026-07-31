import type { ReactNode } from 'react'

type FormSuccessCardProps = {
  title: string
  // Rich body copy. Prefer children when the message needs more than one paragraph.
  children?: ReactNode
  /** Optional extra line under the main copy. */
  detail?: string
}

/**
 * Green confirmation card for form saves.
 * Used after account saves, commission submit, catalog saves, and shop checkout notices.
 * Presentational only. Parent forms own the API success path before mounting this card.
 */
export default function FormSuccessCard({ title, children, detail }: FormSuccessCardProps) {
  // role=status announces the confirmation without interrupting the current focus hard.
  return (
    <div className="form-success-card" role="status" aria-live="polite">
      <div className="form-success-card__icon" aria-hidden>
        ✓
      </div>
      <h2 className="form-success-card__title font-display">{title}</h2>
      {/* children can carry richer copy than a single detail string */}
      {children ? <div className="form-success-card__copy">{children}</div> : null}
      {detail ? <p className="form-success-card__copy">{detail}</p> : null}
    </div>
  )
}

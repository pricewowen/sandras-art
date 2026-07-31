// Shared desk load and soft-fail UI.
// Soft-fail matches dashboard / public browse: muted lede, then blue link(s) below.
// Do not use form-field-error or brand buttons for page-load failures.
import Link from 'next/link'

/** Inline loading copy under a visible page-intro. Uses the ellipsis character (…). */
export function AdminDeskLoading() {
  return (
    <p className="admin-empty" aria-live="polite">
      Loading…
    </p>
  )
}

/**
 * Soft-fail load banner under page-intro.
 * Stacked layout: message, then Try again (same as dashboard browse-empty).
 */
export function AdminDeskLoadError({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <div className="browse-empty admin-desk-load-error" role="alert">
      <p className="browse-empty__lede">{message}</p>
      <div className="browse-empty__actions">
        <button type="button" className="browse-empty__action" onClick={onRetry}>
          Try again
        </button>
      </div>
    </div>
  )
}

/**
 * Detail-page loading shell: keep title + Loading… in the lede + blue back link.
 * Matches Edit artwork / Edit user and AdminResourceEmpty spacing.
 */
export function AdminResourceLoading({
  title,
  backHref,
  backLabel,
  subheading = 'Studio desk',
}: {
  title: string
  backHref: string
  backLabel: string
  subheading?: string
}) {
  return (
    <div className="admin-resource">
      <header className="admin-resource__header">
        <div className="admin-resource__heading">
          <p className="subheading">{subheading}</p>
          <h1 className="page-intro__title font-display">{title}</h1>
          <p className="page-intro__lede">Loading…</p>
        </div>
      </header>
      <Link href={backHref} className="admin-resource__back">
        {backLabel}
      </Link>
    </div>
  )
}

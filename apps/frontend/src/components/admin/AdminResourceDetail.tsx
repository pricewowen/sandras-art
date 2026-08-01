// Shared two-column layout for commission and order detail pages.
// Title row then main brief, optional actions column, and aside meta cards.
// Claim or assignment cards usually sit in aside. Reply and fulfillment controls sit in actions.
// Layout only. Parents own BFF session fetches and PATCH handlers for offer, decline, or status.
import Link from 'next/link'
import type { ReactNode } from 'react'

// One label and value pair in a sidebar metadata list.
export type AdminMetaItem = {
  label: string
  value: ReactNode
  // Preserve line breaks for long notes and brief text.
  pre?: boolean
}

type AdminResourceDetailProps = {
  title: string
  // Defaults to Studio desk. Account pages pass Account.
  subheading?: string
  lede?: ReactNode
  // Status badge sits beside the page title.
  badge?: ReactNode
  // Action errors from BFF-backed PATCH calls show above the grid.
  error?: string
  // Blue back link at the bottom of the page (above site footer).
  backHref?: string
  backLabel?: string
  // Primary column: project brief, order summary, etc.
  main: ReactNode
  // Optional action card(s) under main on desktop (same left column).
  // On mobile these stack after the aside so customer or assignment context
  // appears before reply or fulfillment controls.
  actions?: ReactNode
  // Sidebar holds customer contact and activity timestamps.
  aside: ReactNode
}

// Helpdesk-style shell. Title row then main plus aside cards.
export default function AdminResourceDetail({
  title,
  subheading = 'Studio desk',
  lede,
  badge,
  error,
  backHref,
  backLabel,
  main,
  actions,
  aside,
}: AdminResourceDetailProps) {
  // Commission and order pages supply main work area and aside meta cards.
  return (
    <div className="admin-resource">
      <header className="admin-resource__header">
        <div className="admin-resource__heading">
          <p className="subheading">{subheading}</p>
          <div className="admin-resource__title-row">
            <h1 className="page-intro__title font-display">{title}</h1>
            {badge}
          </div>
          {lede ? <p className="page-intro__lede admin-resource__lede">{lede}</p> : null}
        </div>
      </header>

      {error ? (
        // Gateway or validation errors from offer, decline, or status PATCH.
        <p className="form-field-error admin-resource__error" role="alert" aria-live="polite">
          <span className="form-field-error__icon" aria-hidden>
            !
          </span>
          <span>{error}</span>
        </p>
      ) : null}

      <div
        className={`admin-resource__grid${
          actions != null ? ' admin-resource__grid--with-actions' : ''
        }`}
      >
        <div className="admin-resource__main">{main}</div>
        {actions != null ? (
          // Reply or fulfillment controls sit under main on desktop.
          <div className="admin-resource__actions-col">{actions}</div>
        ) : null}
        <aside className="admin-resource__aside">{aside}</aside>
      </div>

      {backHref && backLabel ? (
        <Link href={backHref} className="admin-resource__back">
          {backLabel}
        </Link>
      ) : null}
    </div>
  )
}

// Card wrapper for project brief, reply, customer, or fulfillment sections.
export function AdminResourceCard({
  title,
  // Optional brand eyebrow above the card title (e.g. Users above Customer details).
  subheading,
  description,
  // Right-aligned control on the title row (for example AI assist). AI drafts never auto-save.
  headerAction,
  // Content under the title or description (for example AI preview cards before Apply).
  headerExtra,
  children,
  // Footer often holds Accept, Send reply, or Update status buttons.
  footer,
}: {
  title: string
  subheading?: string
  description?: string
  headerAction?: ReactNode
  headerExtra?: ReactNode
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <section className="studio-form-shell admin-resource__card">
      <header className="admin-resource__card-header">
        {subheading ? <p className="subheading">{subheading}</p> : null}
        <div className="admin-resource__card-title-row">
          <h2 className="admin-resource__card-title font-display">{title}</h2>
          {headerAction ? (
            <div className="admin-resource__card-title-action">{headerAction}</div>
          ) : null}
        </div>
        {description ? (
          <p className="admin-resource__card-desc">{description}</p>
        ) : null}
        {headerExtra ? (
          <div className="admin-resource__card-header-extra">{headerExtra}</div>
        ) : null}
      </header>
      <div className="admin-resource__card-body">{children}</div>
      {footer ? <div className="studio-form__actions studio-form__actions--end">{footer}</div> : null}
    </section>
  )
}

// Renders a definition list of label and value rows for sidebar metadata.
export function AdminMetaList({ items }: { items: AdminMetaItem[] }) {
  if (items.length === 0) return null
  return (
    <dl className="admin-resource__meta">
      {items.map((item) => (
        <div key={item.label} className="admin-resource__meta-row">
          <dt>{item.label}</dt>
          <dd className={item.pre ? 'admin-resource__meta-pre' : undefined}>
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

// Shown when a commission or order id fetch returns not found or fails.
export function AdminResourceEmpty({
  title,
  message,
  backHref,
  backLabel,
  subheading = 'Studio desk',
}: {
  title: string
  message: string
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
          <p className="page-intro__lede">{message}</p>
        </div>
      </header>
      <Link href={backHref} className="admin-resource__back">
        {backLabel}
      </Link>
    </div>
  )
}

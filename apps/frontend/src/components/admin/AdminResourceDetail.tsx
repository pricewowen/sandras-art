import Link from 'next/link'
import type { ReactNode } from 'react'

export type AdminMetaItem = {
  label: string
  value: ReactNode
  pre?: boolean
}

type AdminResourceDetailProps = {
  title: string
  lede?: ReactNode
  badge?: ReactNode
  error?: string
  /** Primary column (~2/3): defining content + work area. */
  main: ReactNode
  /** Secondary column (~1/3): customer, status, metadata. */
  aside: ReactNode
}

/**
 * Resource details layout (Shopify Polaris / helpdesk pattern):
 * title then 2/3 primary plus 1/3 sidebar cards.
 */
export default function AdminResourceDetail({
  title,
  lede,
  badge,
  error,
  main,
  aside,
}: AdminResourceDetailProps) {
  // Parent pages pass work content in main and customer/meta cards in aside.
  return (
    <div className="admin-resource">
      <header className="admin-resource__header">
        <div className="admin-resource__heading">
          <p className="subheading">Studio desk</p>
          <div className="admin-resource__title-row">
            <h1 className="page-intro__title font-display">{title}</h1>
            {badge}
          </div>
          {lede ? <p className="page-intro__lede admin-resource__lede">{lede}</p> : null}
        </div>
      </header>

      {error ? (
        <p className="form-field-error admin-resource__error" role="alert" aria-live="polite">
          <span className="form-field-error__icon" aria-hidden>
            !
          </span>
          <span>{error}</span>
        </p>
      ) : null}

      <div className="admin-resource__grid">
        <div className="admin-resource__main">{main}</div>
        <aside className="admin-resource__aside">{aside}</aside>
      </div>
    </div>
  )
}

export function AdminResourceCard({
  title,
  description,
  children,
  footer,
}: {
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <section className="studio-form-shell admin-resource__card">
      <header className="admin-resource__card-header">
        <h2 className="admin-resource__card-title font-display">{title}</h2>
        {description ? (
          <p className="admin-resource__card-desc">{description}</p>
        ) : null}
      </header>
      <div className="admin-resource__card-body">{children}</div>
      {footer ? (
        <div className="studio-form-card__footer admin-resource__card-footer">{footer}</div>
      ) : null}
    </section>
  )
}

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

export function AdminResourceEmpty({
  title,
  message,
  backHref,
  backLabel,
}: {
  title: string
  message: string
  backHref: string
  backLabel: string
}) {
  return (
    <div className="admin-resource">
      <header className="admin-resource__header">
        <div className="admin-resource__heading">
          <p className="subheading">Studio desk</p>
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

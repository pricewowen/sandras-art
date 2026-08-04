// Card-matching skeleton shells for admin desk hydrate states.
// Reuse real layout classes (dashboard grid, settings cards, resource grid).
// Parents own BFF loads; these components never fetch.

function SettingsCardSkeleton() {
  return (
    <section className="studio-form-shell account-settings-card" aria-hidden>
      <div className="account-settings-card__body">
        <div className="admin-dash-skel-stack">
          <div className="skeleton admin-dash-skel admin-dash-skel--line-sm" />
          <div className="skeleton admin-dash-skel admin-dash-skel--line" />
          <div className="skeleton admin-dash-skel admin-dash-skel--field" />
          <div className="skeleton admin-dash-skel admin-dash-skel--field" />
        </div>
      </div>
    </section>
  )
}

function DashRequestRowSkeleton() {
  return (
    <li aria-hidden>
      <div className="admin-dash-request">
        <div className="admin-dash-request__content">
          <div className="skeleton admin-dash-skel admin-dash-skel--line" />
          <div className="skeleton admin-dash-skel admin-dash-skel--line-sm" />
        </div>
        <div className="admin-dash-request__aside">
          <div className="skeleton admin-dash-skel admin-dash-skel--badge" />
        </div>
      </div>
    </li>
  )
}

/** Mirrors dashboard grid: recent lists, metrics, and checklist (3 steps). */
export function AdminDashboardSkeleton() {
  return (
    <div className="admin-dash__grid" aria-busy="true" aria-live="polite">
      <div className="admin-dash__main">
        <section className="admin-dash-card admin-dash-card--list" aria-hidden>
          <div className="admin-dash-card__header">
            <div className="skeleton admin-dash-skel admin-dash-skel--line" />
          </div>
          <ul className="admin-dash-requests">
            <DashRequestRowSkeleton />
            <DashRequestRowSkeleton />
            <DashRequestRowSkeleton />
          </ul>
        </section>

        <section className="admin-dash-card admin-dash-card--list" aria-hidden>
          <div className="admin-dash-card__header">
            <div className="skeleton admin-dash-skel admin-dash-skel--line" />
          </div>
          <ul className="admin-dash-requests">
            <DashRequestRowSkeleton />
            <DashRequestRowSkeleton />
            <DashRequestRowSkeleton />
          </ul>
        </section>
      </div>

      <aside className="admin-dash__side">
        <section className="admin-dash-card" aria-hidden>
          <div className="skeleton admin-dash-skel admin-dash-skel--line" />
          <div className="admin-dash-metrics admin-dash-skel-gap">
            {[0, 1, 2, 3].map((key) => (
              <div key={key} className="admin-dash-metric">
                <div className="skeleton admin-dash-skel admin-dash-skel--line-sm" />
                <div className="skeleton admin-dash-skel admin-dash-skel--metric" />
              </div>
            ))}
          </div>
        </section>

        <section className="admin-dash-card" aria-hidden>
          <div className="skeleton admin-dash-skel admin-dash-skel--line" />
          <ul className="admin-dash-checklist admin-dash-skel-gap">
            {[0, 1, 2].map((key) => (
              <li key={key}>
                <div className="admin-dash-check">
                  <span className="admin-dash-check__mark" aria-hidden>
                    <div className="skeleton admin-dash-skel admin-dash-skel--metric" />
                  </span>
                  <span className="admin-dash-check__copy">
                    <div className="skeleton admin-dash-skel admin-dash-skel--line" />
                    <div className="skeleton admin-dash-skel admin-dash-skel--line-sm" />
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </aside>
    </div>
  )
}

/** Studio settings (2 cards) or account settings (4 cards in 2 columns). */
export function AdminSettingsSkeleton({
  variant = 'studio',
}: {
  variant?: 'studio' | 'account'
}) {
  if (variant === 'account') {
    return (
      <div
        className="account-settings-grid account-settings-grid--admin"
        aria-busy="true"
        aria-live="polite"
      >
        <div className="account-settings-col account-settings-col--details">
          <SettingsCardSkeleton />
          <SettingsCardSkeleton />
        </div>
        <div className="account-settings-col account-settings-col--settings">
          <SettingsCardSkeleton />
          <SettingsCardSkeleton />
        </div>
      </div>
    )
  }

  return (
    <div className="studio-settings__grid" aria-busy="true" aria-live="polite">
      <SettingsCardSkeleton />
      <SettingsCardSkeleton />
    </div>
  )
}

/** Commission/order detail: main card + aside meta cards. */
export function AdminResourceDetailSkeleton() {
  return (
    <div
      className="admin-resource__grid admin-resource__grid--with-actions"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="admin-resource__main">
        <section className="studio-form-shell admin-resource__card" aria-hidden>
          <header className="admin-resource__card-header">
            <div className="skeleton admin-dash-skel admin-dash-skel--line" />
            <div className="skeleton admin-dash-skel admin-dash-skel--line-sm" />
          </header>
          <div className="admin-resource__card-body">
            <div className="admin-dash-skel-stack">
              <div className="skeleton admin-dash-skel admin-dash-skel--field" />
              <div className="skeleton admin-dash-skel admin-dash-skel--field" />
              <div className="skeleton admin-dash-skel admin-dash-skel--block" />
            </div>
          </div>
        </section>
      </div>
      <div className="admin-resource__actions-col">
        <section className="studio-form-shell admin-resource__card" aria-hidden>
          <header className="admin-resource__card-header">
            <div className="skeleton admin-dash-skel admin-dash-skel--line" />
          </header>
          <div className="admin-resource__card-body">
            <div className="skeleton admin-dash-skel admin-dash-skel--field" />
            <div className="skeleton admin-dash-skel admin-dash-skel--field" />
          </div>
        </section>
      </div>
      <aside className="admin-resource__aside">
        <section className="studio-form-shell admin-resource__card" aria-hidden>
          <header className="admin-resource__card-header">
            <div className="skeleton admin-dash-skel admin-dash-skel--line" />
          </header>
          <div className="admin-resource__card-body">
            <div className="admin-dash-skel-stack">
              <div className="skeleton admin-dash-skel admin-dash-skel--line-sm" />
              <div className="skeleton admin-dash-skel admin-dash-skel--line" />
              <div className="skeleton admin-dash-skel admin-dash-skel--line-sm" />
              <div className="skeleton admin-dash-skel admin-dash-skel--line" />
            </div>
          </div>
        </section>
      </aside>
    </div>
  )
}

/** Desk list / catalog hydrate: sidebar stub + desk-row shells. */
export function AdminDeskBrowseSkeleton({
  variant = 'plain',
  rowCount = variant === 'catalog' ? 5 : 4,
}: {
  variant?: 'plain' | 'catalog'
  rowCount?: number
}) {
  const plain = variant === 'plain'
  return (
    <div className="browse-layout admin-catalog" aria-busy="true" aria-live="polite">
      <div className="browse-sidebar" aria-hidden>
        <div className="skeleton h-64 w-full rounded-md" />
      </div>
      <div className="browse-results">
        <ul className="admin-desk-list" aria-hidden>
          {Array.from({ length: rowCount }, (_, i) => (
            <li
              key={i}
              className={
                plain
                  ? 'admin-desk-row admin-desk-row--plain admin-desk-row--skel'
                  : 'admin-desk-row admin-desk-row--skel'
              }
            >
              {plain ? null : <div className="skeleton admin-desk-row__thumb" />}
              <div className="admin-desk-row__meta">
                {plain ? (
                  <div className="admin-desk-row__primary">
                    <div className="skeleton admin-dash-skel admin-dash-skel--line" />
                    <div className="skeleton admin-dash-skel admin-dash-skel--line-sm" />
                  </div>
                ) : (
                  <div>
                    <div className="skeleton admin-dash-skel admin-dash-skel--line" />
                    <div className="skeleton admin-dash-skel admin-dash-skel--line-sm" />
                  </div>
                )}
                {plain ? <p className="admin-desk-row__aside" /> : null}
              </div>
              {plain ? (
                <div className="admin-desk-row__actions">
                  <div className="skeleton admin-dash-skel admin-dash-skel--badge" />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/** Artwork create/edit and user detail form shells. */
export function AdminFormPageSkeleton() {
  return (
    <div
      className="artwork-form-editor artwork-form-editor--stacked"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="studio-form-shell artwork-form-shell" aria-hidden>
        <div className="admin-dash-skel-stack">
          <div className="skeleton admin-dash-skel admin-dash-skel--line-sm" />
          <div className="skeleton admin-dash-skel admin-dash-skel--line" />
          <div className="skeleton admin-dash-skel admin-dash-skel--line-sm" />
          <div className="skeleton admin-dash-skel admin-dash-skel--field" />
          <div className="skeleton admin-dash-skel admin-dash-skel--field" />
          <div className="skeleton admin-dash-skel admin-dash-skel--field" />
          <div className="skeleton admin-dash-skel admin-dash-skel--block" />
        </div>
      </div>
    </div>
  )
}

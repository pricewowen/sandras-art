'use client'

import { useAdminSiteView } from '@/hooks/useAdminSiteView'

/** Persistent exit control for admin public-site preview. */
export default function AdminSiteViewBanner() {
  const { viewingAsCustomer, exitCustomerView } = useAdminSiteView()

  if (!viewingAsCustomer) return null

  return (
    <div className="admin-site-view-banner" role="status" aria-live="polite">
      <div className="container-page admin-site-view-banner__inner">
        <p className="admin-site-view-banner__message">
          <span className="admin-site-view-banner__label">Viewing site as customer</span>
          <span className="admin-site-view-banner__detail">
            You are still signed in as admin. Changes stay under your admin account.
          </span>
        </p>
        <button
          type="button"
          className="admin-site-view-banner__exit"
          onClick={exitCustomerView}
        >
          Back to admin desk
        </button>
      </div>
    </div>
  )
}

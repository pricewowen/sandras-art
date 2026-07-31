'use client'

// Blocks ADMIN / SUPER_ADMIN from customer commerce pages with the unavailable empty state.
// Session from GET /api/auth/session, then isAdminRole decides allowed or blocked.
// Unlike AuthGate, guests are allowed through. Only signed-in staff are blocked.
import ArtworkNotFound from '@/components/artwork/ArtworkNotFound'
import { fetchAuthSession, isAdminRole } from '@/lib/auth'
import { useCallback, useEffect, useState, type ReactNode } from 'react'

// title and secondary link copy come from the parent commerce page.
type StaffCommerceGateProps = {
  children: ReactNode
  title: string
  secondaryHref: string
  secondaryLabel: string
}

// loading first, then allowed (show children) or blocked (empty state).
type GateStatus = 'loading' | 'allowed' | 'blocked'

// Message shown when staff hit cart, checkout, or other customer-only routes.
const STAFF_LEDE =
  'Use a separate customer account for this. Your admin login is for managing the desk only.'

export default function StaffCommerceGate({
  children,
  title,
  secondaryHref,
  secondaryLabel,
}: StaffCommerceGateProps) {
  // Starts loading so we do not flash commerce UI before the cookie is read.
  const [status, setStatus] = useState<GateStatus>('loading')

  // Read BFF session via /api/auth/session, then role, then set allowed or blocked.
  const refresh = useCallback(() => {
    void fetchAuthSession().then((session) => {
      // Guests and customers may shop. Only staff are redirected to the empty state.
      if (!session.authenticated) {
        setStatus('allowed')
        return
      }
      setStatus(isAdminRole(session.role) ? 'blocked' : 'allowed')
    })
  }, [])

  // Re-check on mount, auth-change events, and window focus (cookie may change elsewhere).
  useEffect(() => {
    refresh()
    window.addEventListener('auth-change', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      window.removeEventListener('auth-change', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [refresh])

  // Brief placeholder until refresh finishes the first cookie read.
  // Avoids flashing cart or checkout UI to an admin before the role gate runs.
  if (status === 'loading') {
    return (
      <div className="p-6" aria-live="polite">
        Loading…
      </div>
    )
  }

  // Role gate blocked. ADMIN and SUPER_ADMIN never see customer purchase UI.
  // Reuses ArtworkNotFound so staff get the same empty-state chrome as missing pieces.
  if (status === 'blocked') {
    return (
      <ArtworkNotFound
        title={title}
        message={STAFF_LEDE}
        // Primary escape hatch back to the admin desk.
        backHref="/admin/dashboard"
        backLabel="Back to dashboard"
        // Parent usually passes /shop or /commission as a safe secondary path.
        secondaryHref={secondaryHref}
        secondaryLabel={secondaryLabel}
      />
    )
  }

  // Customer or guest. Parent commerce page content renders as usual.
  // Checkout and cart forms then run their own validation then order-service hops.
  return children
}

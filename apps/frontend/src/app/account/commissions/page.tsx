'use client'

// Signed-in customer list of commission requests from getMyCommissions.
import { useEffect, useState } from 'react'

import { CommissionStatusBadge } from '@/components/admin/AdminStatusBadge'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { getMyCommissions } from '@/lib/api'
import { clearJwtToken, getJwtToken } from '@/lib/auth'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import type { Commission } from '@/types'
import { useRouter } from 'next/navigation'

export default function CustomerCommissionsPage() {
  const router = useRouter()
  const { className: bandClass } = homeSectionAttrs('light')
  const [items, setItems] = useState<Commission[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch the signed-in customer commission list on mount.
  useEffect(() => {
    const token = getJwtToken()
    if (!token) {
      setError('You need to sign in again.')
      setLoading(false)
      return
    }

    let cancelled = false
    void (async () => {
      try {
        const response = await getMyCommissions(token)
        if (cancelled) return
        if (response.success === false) {
          setError(response.message?.trim() || 'Your requests did not load. Try again.')
          setItems([])
          return
        }
        setItems(response.data ?? [])
        setError(null)
      } catch (err) {
        if (cancelled) return
        const message = err instanceof Error ? err.message : 'Your requests did not load. Try again.'
        if (/unauthorized/i.test(message)) {
          clearJwtToken()
          router.replace('/sign-in')
          return
        }
        setError(message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [router])

  return (
    <section className={bandClass}>
      <div className="container-page page-intro account-list">
        <p className="subheading">Account</p>
        <h1 className="page-intro__title font-display">Your requests</h1>
        <p className="page-intro__lede">
          Your commission requests.
        </p>

        {loading ? (
          <p className="account-list__hint" aria-live="polite">
            Loading requests…
          </p>
        ) : null}

        {error ? (
          <p className="account-list__error" role="alert">
            {error}
          </p>
        ) : null}

        {!loading && !error && items.length === 0 ? (
          <p className="account-list__empty">
            No commission requests yet.
          </p>
        ) : null}

        {!loading && !error && items.length > 0 ? (
          <ul className="account-list__rows">
            {items.map((c) => (
              <li key={c.id} className="account-list__row">
                <div className="account-list__meta">
                  <p className="account-list__title font-display">Request #{c.id}</p>
                  <p className="account-list__detail">
                    {[c.pieceType?.trim(), formatRelativeDay(c.dateCreated)]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
                <CommissionStatusBadge status={c.status} />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  )
}

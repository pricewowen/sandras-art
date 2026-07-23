'use client'

// Signed-in customer commission list. Desk rows link to read-only detail.
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

import AdminRowOpenArrow from '@/components/admin/AdminRowOpenArrow'
import { CustomerCommissionStatusBadge } from '@/components/admin/AdminStatusBadge'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { getMyCommissions } from '@/lib/api'
import { clearJwtToken, getJwtToken } from '@/lib/auth'
import { customerCommissionStatusLabel } from '@/lib/commissionStatus'
import { formatRelativeDay } from '@/lib/formatRelativeDay'
import type { Commission } from '@/types'

function requestTitle(commission: Commission): string {
  return commission.pieceType?.trim() || 'Commission request'
}

export default function CustomerCommissionsPage() {
  const router = useRouter()
  const { className: bandClass } = homeSectionAttrs('light')
  const [items, setItems] = useState<Commission[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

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
        const message =
          err instanceof Error ? err.message : 'Your requests did not load. Try again.'
        if (/^unauthorized$/i.test(message)) {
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
      <div className="container-page page-intro">
        <p className="subheading">Account</p>
        <h1 className="page-intro__title font-display">Your requests</h1>
        <p className="page-intro__lede">Commission requests and studio replies.</p>

        {loading ? (
          <p className="admin-empty" aria-live="polite">
            Loading requests…
          </p>
        ) : null}

        {error ? (
          <p className="form-field-error" role="alert">
            <span className="form-field-error__icon" aria-hidden>
              !
            </span>
            <span>{error}</span>
          </p>
        ) : null}

        {!loading && !error && items.length === 0 ? (
          <p className="admin-empty">No commission requests yet.</p>
        ) : null}

        {!loading && !error && items.length > 0 ? (
          <ul className="admin-desk-list">
            {items.map((commission) => {
              const title = requestTitle(commission)
              const secondary = [
                commission.dimensions?.trim() || commission.budgetRange?.trim(),
                formatRelativeDay(commission.dateCreated),
              ]
                .map((value) => value?.trim())
                .filter((value): value is string => Boolean(value))
                .join(' · ')

              return (
                <li key={commission.id}>
                  <Link
                    href={`/account/commissions/${commission.id}`}
                    className="admin-desk-row admin-desk-row--plain"
                    aria-label={`View request ${title}, ${customerCommissionStatusLabel(commission.status)}`}
                  >
                    <div className="admin-desk-row__meta">
                      <div className="admin-desk-row__primary">
                        <p className="admin-desk-row__title font-display">{title}</p>
                        {secondary ? (
                          <p className="admin-desk-row__detail">{secondary}</p>
                        ) : null}
                      </div>
                    </div>
                    <div className="admin-desk-row__actions">
                      <CustomerCommissionStatusBadge status={commission.status} />
                      <AdminRowOpenArrow />
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        ) : null}
      </div>
    </section>
  )
}

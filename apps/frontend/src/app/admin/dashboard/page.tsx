'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

import { Button } from '@/components/ui/Button'
import { getArtworks, getCommissions } from '@/lib/api'
import { clearJwtToken, getJwtToken } from '@/lib/auth'

export default function AdminDashboardPage() {
  const router = useRouter()
  const [artworkCount, setArtworkCount] = useState<number | null>(null)
  const [commissionCount, setCommissionCount] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = getJwtToken()
    if (!token) return

    async function loadCounts() {
      try {
        const [artworksRes, commissionsRes] = await Promise.all([
          getArtworks('All', 0, 1),
          getCommissions(token!),
        ])
        setArtworkCount(artworksRes.data.totalItems)
        setCommissionCount(commissionsRes.data?.length ?? 0)
      } catch (err) {
        if (err instanceof Error && err.message === 'Unauthorized') {
          clearJwtToken()
          router.replace('/sign-in')
          return
        }
      } finally {
        setLoading(false)
      }
    }

    loadCounts()
  }, [router])

  return (
    <div>
      <h1 className="admin-page-title">Dashboard</h1>
      <p className="admin-dashboard-stat">
        Welcome to the admin panel. Manage portfolio pieces and review commission
        requests from here.
      </p>

      {loading ? (
        <p className="admin-dashboard-stat">Loading summary...</p>
      ) : (
        <>
          <p className="admin-dashboard-stat">
            {artworkCount ?? 0} artwork{artworkCount === 1 ? '' : 's'} in catalog
          </p>
          <p className="admin-dashboard-stat">
            {commissionCount ?? 0} commission request
            {commissionCount === 1 ? '' : 's'}
          </p>
        </>
      )}

      <div className="admin-dashboard-links">
        <Button href="/admin/artworks">Manage Portfolio</Button>
        <Button href="/admin/commissions" variant="secondary">
          View Requests
        </Button>
      </div>

      <p className="admin-dashboard-stat">
        Need to sign in again? Use the{' '}
        <Link href="/sign-in" className="admin-action-link">
          sign-in page
        </Link>
        .
      </p>
    </div>
  )
}

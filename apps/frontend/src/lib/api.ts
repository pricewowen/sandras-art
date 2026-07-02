import type { ApiResponse, CommissionRequest, PagedResponse, Artwork, ArtworkListing, ShopStatus } from '@/types'

const BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ||
  'http://localhost:8082/api/v1'

const CATEGORY_PARAM: Record<string, string> = {
  'Wall Art': 'wall-art',
  'Tables': 'table',
  'Commissions': 'commissions',
}

export async function getArtworks(
  category?: string,
  page: number = 0,
  size: number = 9,
  listing?: ArtworkListing,
  shopStatus?: ShopStatus
): Promise<ApiResponse<PagedResponse<Artwork>>> {
  const params = new URLSearchParams()

  if (category && category !== 'All') {
    const param = CATEGORY_PARAM[category] ?? category.toLowerCase()
    params.append('category', param)
  }

  if (listing) {
    params.append('listing', listing)
  }

  if (shopStatus) {
    params.append('shopStatus', shopStatus)
  }

  params.append('page', page.toString())
  params.append('size', size.toString())

  const res = await fetch(`${BASE}/artworks?${params.toString()}`, {
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })

  if (!res.ok) throw new Error('Failed to fetch artworks')

  return res.json()
}

export async function getArtworkById(id: string): Promise<Artwork | null> {
  const res = await fetch(`${BASE}/artworks/${encodeURIComponent(id)}`, {
    cache: 'no-store',
    credentials: 'omit',
    mode: 'cors',
  })

  if (res.status === 404) return null
  if (!res.ok) throw new Error('Failed to fetch artwork')

  const json: ApiResponse<Artwork> = await res.json()
  return json.data
}

export async function submitCommission(data: CommissionRequest) {
  const res = await fetch(`${BASE}/commissions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'omit',
    mode: 'cors',
  })
  if (!res.ok) throw new Error('Failed to submit commission')
  return res.json()
}

export async function login(email: string, password: string) {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  if (!res.ok) throw new Error('Login failed')
  return res.json()
}

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080/api/v1'

// export async function getArtworks(category?: string) {
//   const params = category && category !== 'All' ? `?category=${category.toLowerCase().replace(' ', '_')}` : ''
//   const res = await fetch(`${BASE}/artworks${params}`)
//   if (!res.ok) throw new Error('Failed to fetch artworks')
//   return res.json()
// }

// export async function getArtwork(id: number) {
//   const res = await fetch(`${BASE}/artworks/${id}`)
//   if (!res.ok) throw new Error('Failed to fetch artwork')
//   return res.json()
// }

export async function getArtworks(category?: string, page: number = 0, size: number = 9) {
  const params = new URLSearchParams();

  // Category filter (backend uses "wall art", "table", "commissions")
  if (category && category !== "All") {
    params.append("category", category.toLowerCase());
  }

  params.append("page", page.toString());
  params.append("size", size.toString());

  const res = await fetch(`${BASE}/artworks?${params.toString()}`, {
    cache: "no-store",
  });

  if (!res.ok) throw new Error("Failed to fetch artworks");

  const json = await res.json();
  return json; // contains data, page, size, totalPages, etc.
}


export async function submitCommission(data: Record<string, string>) {
  const res = await fetch(`${BASE}/commissions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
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

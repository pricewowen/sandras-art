import EditArtworkClient from '@/app/admin/artworks/[id]/edit/EditArtworkClient'
import { AdminFormPageSkeleton } from '@/components/admin/AdminDeskSkeletons'
import { getArtworkById } from '@/lib/api'
import type { Metadata } from 'next'
import { Suspense } from 'react'

// Next.js 16 async route props for dynamic id and optional listing query.
type PageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ listing?: string }>
}

// Server metadata fetch uses public artwork GET (RSC hits gateway :8082, not the browser BFF).
// AuthGate already required ADMIN in /admin/layout.tsx before this RSC renders.
export async function generateMetadata({
  params,
  searchParams,
}: PageProps): Promise<Metadata> {
  const { id } = await params
  const { listing } = await searchParams
  const isShop = listing === 'shop'
  const fallback = isShop ? 'Edit listing' : 'Edit work'

  try {
    // Same id fetch seeds the document title when the artwork is available.
    const artwork = await getArtworkById(id)
    const name = artwork?.title?.trim()
    if (name) {
      return { title: isShop ? `Edit listing · ${name}` : `Edit work · ${name}` }
    }
  } catch {
    // Soft fallback title when artwork is missing or gateway is down. No session clear here.
  }

  return { title: fallback }
}

export default function EditArtworkPage() {
  // Client loads artwork by id via BFF then mounts multipart edit form.
  // Suspense wraps useSearchParams in the client child.
  return (
    <Suspense
      fallback={
        <div className="artwork-editor-page">
          <header className="page-intro">
            <p className="subheading">Studio desk</p>
            <h1 className="page-intro__title font-display">Edit in catalog</h1>
          </header>
          <AdminFormPageSkeleton />
        </div>
      }
    >
      <EditArtworkClient />
    </Suspense>
  )
}

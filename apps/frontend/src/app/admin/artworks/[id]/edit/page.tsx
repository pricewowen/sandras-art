import EditArtworkClient from '@/app/admin/artworks/[id]/edit/EditArtworkClient'
import { getArtworkById } from '@/lib/api'
import type { Metadata } from 'next'
import { Suspense } from 'react'

type PageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ listing?: string }>
}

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
    // keep fallback title
  }

  return { title: fallback }
}

export default function EditArtworkPage() {
  return (
    <Suspense
      fallback={
        <div className="artwork-editor-page">
          <header className="page-intro">
            <p className="subheading">Studio desk</p>
            <h1 className="page-intro__title font-display">Edit in catalog</h1>
            <p className="page-intro__lede">Loading…</p>
          </header>
        </div>
      }
    >
      <EditArtworkClient />
    </Suspense>
  )
}

import NewArtworkClient from '@/app/admin/artworks/new/NewArtworkClient'
import type { Metadata } from 'next'
import { Suspense } from 'react'

type PageProps = {
  searchParams: Promise<{ listing?: string }>
}

// Tab title follows shop vs portfolio from the create form query param.
export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const { listing } = await searchParams
  // listing=shop becomes Add listing. Anything else becomes Add work.
  return {
    title: listing === 'shop' ? 'Add listing' : 'Add work',
  }
}

export default function AddArtworkPage() {
  // Client form reads searchParams for listing type and multipart create target.
  // Suspense wraps useSearchParams in NewArtworkClient per Next.js rules.
  return (
    <Suspense
      fallback={
        <div className="artwork-editor-page">
          <header className="page-intro">
            <p className="subheading">Studio desk</p>
            <h1 className="page-intro__title font-display">Add to catalog</h1>
            <p className="page-intro__lede">Loading…</p>
          </header>
        </div>
      }
    >
      <NewArtworkClient />
    </Suspense>
  )
}

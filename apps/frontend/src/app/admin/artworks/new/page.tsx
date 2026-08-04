// Admin RSC route for creating a catalog artwork (shop listing or portfolio work).
// AuthGate already required ADMIN in /admin/layout.tsx before this page renders.
// Tab title follows listing=shop vs portfolio from the create form query param.
// Client form (NewArtworkClient) reads searchParams, validates, then multipart create via BFF.
import NewArtworkClient from '@/app/admin/artworks/new/NewArtworkClient'
import { AdminFormPageSkeleton } from '@/components/admin/AdminDeskSkeletons'
import type { Metadata } from 'next'
import { Suspense } from 'react'

type PageProps = {
  searchParams: Promise<{ listing?: string }>
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const { listing } = await searchParams
  // listing=shop becomes Add listing. Anything else becomes Add work.
  return {
    title: listing === 'shop' ? 'Add listing' : 'Add work',
  }
}

export default function AddArtworkPage() {
  // Client form reads searchParams for listing type and multipart create via BFF.
  // Suspense wraps useSearchParams in NewArtworkClient per Next.js rules.
  return (
    <Suspense
      fallback={
        <div className="artwork-editor-page">
          <header className="page-intro">
            <p className="subheading">Studio desk</p>
            <h1 className="page-intro__title font-display">Add to catalog</h1>
          </header>
          <AdminFormPageSkeleton />
        </div>
      }
    >
      <NewArtworkClient />
    </Suspense>
  )
}

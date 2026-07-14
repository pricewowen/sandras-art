import Link from 'next/link'

type EditArtworkPageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ listing?: string }>
}

function backHref(listing?: string): string {
  return listing === 'shop' ? '/admin/listings' : '/admin/works'
}

function backLabel(listing?: string): string {
  return listing === 'shop' ? 'Back to Listings' : 'Back to Works'
}

export default async function EditArtworkPage({ params, searchParams }: EditArtworkPageProps) {
  const { id } = await params
  const { listing } = await searchParams

  return (
    <div>
      <Link href={backHref(listing)} className="admin-stub-back">
        {backLabel(listing)}
      </Link>
      <h1 className="admin-page-title">Edit Artwork #{id}</h1>
      <p className="admin-empty">
        The edit artwork form will be implemented in PROJ-146. This route is wired so Edit actions
        on the Listings and Works lists navigate here.
      </p>
    </div>
  )
}

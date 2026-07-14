import Link from 'next/link'

type AddArtworkPageProps = {
  searchParams: Promise<{ listing?: string }>
}

function backHref(listing?: string): string {
  return listing === 'shop' ? '/admin/listings' : '/admin/works'
}

function backLabel(listing?: string): string {
  return listing === 'shop' ? 'Back to Listings' : 'Back to Works'
}

export default async function AddArtworkPage({ searchParams }: AddArtworkPageProps) {
  const { listing } = await searchParams

  return (
    <div>
      <Link href={backHref(listing)} className="admin-stub-back">
        {backLabel(listing)}
      </Link>
      <h1 className="admin-page-title">Add Piece</h1>
      <p className="admin-empty">
        The Add Piece form will be implemented in PROJ-143. This route is wired so Add from the
        nav and from the Listings and Works lists navigates here.
      </p>
    </div>
  )
}

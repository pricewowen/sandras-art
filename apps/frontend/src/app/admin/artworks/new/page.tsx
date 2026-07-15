import Link from 'next/link'

type AddArtworkPageProps = {
  searchParams: Promise<{ listing?: string }>
}

function backHref(listing?: string): string {
  return listing === 'shop' ? '/admin/shop' : '/admin/portfolio'
}

function backLabel(listing?: string): string {
  return listing === 'shop' ? 'Back to Shop' : 'Back to Portfolio'
}

export default async function AddArtworkPage({ searchParams }: AddArtworkPageProps) {
  const { listing } = await searchParams
  const pageTitle =
    listing === 'portfolio' ? 'Add Work' : listing === 'shop' ? 'Add Listing' : 'Add Artwork'

  return (
    <div>
      <Link href={backHref(listing)} className="admin-stub-back">
        {backLabel(listing)}
      </Link>
      <header className="page-intro">
        <p className="subheading">Studio desk</p>
        <h1 className="page-intro__title font-display">{pageTitle}</h1>
        <p className="page-intro__lede">
          The add form will be implemented in PROJ-143. This route is wired so Add from the nav and
          from the Shop and Portfolio lists navigates here.
        </p>
      </header>
    </div>
  )
}

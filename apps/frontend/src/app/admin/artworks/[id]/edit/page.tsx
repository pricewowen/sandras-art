import Link from 'next/link'

type EditArtworkPageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ listing?: string }>
}

function backHref(listing?: string): string {
  return listing === 'shop' ? '/admin/shop' : '/admin/portfolio'
}

function backLabel(listing?: string): string {
  return listing === 'shop' ? 'Back to Shop' : 'Back to Portfolio'
}

export default async function EditArtworkPage({ params, searchParams }: EditArtworkPageProps) {
  const { id } = await params
  const { listing } = await searchParams
  const kind = listing === 'portfolio' ? 'Work' : listing === 'shop' ? 'Listing' : 'Artwork'

  return (
    <div>
      <Link href={backHref(listing)} className="admin-stub-back">
        {backLabel(listing)}
      </Link>
      <header className="page-intro">
        <p className="subheading">Studio desk</p>
        <h1 className="page-intro__title font-display">
          Edit {kind} #{id}
        </h1>
        <p className="page-intro__lede">
          The edit form will be implemented in PROJ-146. This route is wired so Edit actions on the
          Shop and Portfolio lists navigate here.
        </p>
      </header>
    </div>
  )
}

import Link from 'next/link'

type EditArtworkPageProps = {
  params: Promise<{ id: string }>
}

export default async function EditArtworkPage({ params }: EditArtworkPageProps) {
  const { id } = await params

  return (
    <div>
      <Link href="/admin/artworks" className="admin-stub-back">
        Back to Manage Portfolio
      </Link>
      <h1 className="admin-page-title">Edit Artwork #{id}</h1>
      <p className="admin-empty">
        The edit artwork form will be implemented in PROJ-146. This route is wired so
        Edit actions on the Manage Portfolio list navigate here.
      </p>
    </div>
  )
}

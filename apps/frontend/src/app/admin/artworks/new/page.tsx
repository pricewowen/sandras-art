import Link from 'next/link'

export default function AddArtworkPage() {
  return (
    <div>
      <Link href="/admin/artworks" className="admin-stub-back">
        Back to Manage Portfolio
      </Link>
      <h1 className="admin-page-title">Add Piece</h1>
      <p className="admin-empty">
        The Add Piece form will be implemented in PROJ-143. This route is wired so
        the + Add button on the Manage Portfolio list navigates here.
      </p>
    </div>
  )
}

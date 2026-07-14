import ManageArtworkList from '@/components/admin/ManageArtworkList'

export default function AdminWorksPage() {
  return (
    <div>
      <h1 className="admin-page-title">Works</h1>
      <ManageArtworkList listing="portfolio" />
    </div>
  )
}

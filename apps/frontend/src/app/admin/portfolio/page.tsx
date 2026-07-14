import ManageArtworkList from '@/components/admin/ManageArtworkList'

export default function AdminPortfolioPage() {
  return (
    <div>
      <h1 className="admin-page-title">Portfolio</h1>
      <ManageArtworkList listing="portfolio" />
    </div>
  )
}

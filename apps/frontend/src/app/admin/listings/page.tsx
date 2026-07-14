import ManageArtworkList from '@/components/admin/ManageArtworkList'

export default function AdminListingsPage() {
  return (
    <div>
      <h1 className="admin-page-title">Listings</h1>
      <ManageArtworkList listing="shop" />
    </div>
  )
}

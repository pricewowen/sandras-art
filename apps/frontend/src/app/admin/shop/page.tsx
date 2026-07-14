import ManageArtworkList from '@/components/admin/ManageArtworkList'

export default function AdminShopPage() {
  return (
    <div>
      <h1 className="admin-page-title">Shop</h1>
      <ManageArtworkList listing="shop" />
    </div>
  )
}

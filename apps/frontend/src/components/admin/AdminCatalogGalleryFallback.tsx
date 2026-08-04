// Desk-row skeleton for admin listings/works catalog hydrate (not the public product grid).
// Used by AdminCatalogPage Suspense and AdminCatalogGallery first-load loadingUI.
// No BFF fetch here. Parent gallery owns useCatalogBrowse and admin JWT list loads.
import { AdminDeskBrowseSkeleton } from '@/components/admin/AdminDeskSkeletons'

export default function AdminCatalogGalleryFallback() {
  return <AdminDeskBrowseSkeleton variant="catalog" rowCount={5} />
}

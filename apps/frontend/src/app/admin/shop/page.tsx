import { redirect } from 'next/navigation'

/** Legacy path — prefer /admin/listings. */
export default function AdminShopRedirectPage() {
  redirect('/admin/listings')
}

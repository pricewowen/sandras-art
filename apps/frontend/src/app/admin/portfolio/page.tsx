import { redirect } from 'next/navigation'

/** Legacy path — prefer /admin/works. */
export default function AdminPortfolioRedirectPage() {
  redirect('/admin/works')
}

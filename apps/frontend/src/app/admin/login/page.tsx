import { redirect } from 'next/navigation'

/** Legacy route — admin auth uses the public `/sign-in` page. */
export default function AdminLoginRedirect() {
  redirect('/sign-in')
}

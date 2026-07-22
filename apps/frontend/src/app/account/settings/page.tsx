import { redirect } from 'next/navigation'

/** Settings live on /account — keep old URL working. */
export default function AccountSettingsRedirectPage() {
  redirect('/account')
}

import { redirect } from 'next/navigation'

// Settings live on /account. Keep the old /account/settings URL working.
export default function AccountSettingsRedirectPage() {
  redirect('/account')
}

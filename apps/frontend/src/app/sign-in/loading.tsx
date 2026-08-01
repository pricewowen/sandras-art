import { AuthPageLoading } from '@/components/ui/PublicPageLoading'

// RSC loading shell for /sign-in while the standalone page chunk resolves.
// Does not call /api/auth/session or touch the HttpOnly jwt cookie.
// Sign-in form and cookie write live in AuthStandalonePage after this shell unmounts.
export default function SignInLoading() {
  return <AuthPageLoading />
}

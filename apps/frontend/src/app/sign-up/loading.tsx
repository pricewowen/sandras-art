import { AuthPageLoading } from '@/components/ui/PublicPageLoading'

// RSC loading shell for /sign-up while the standalone page chunk resolves.
// Does not register an account or write a JWT. Sign-up still requires verify-email before session.
export default function SignUpLoading() {
  return <AuthPageLoading />
}

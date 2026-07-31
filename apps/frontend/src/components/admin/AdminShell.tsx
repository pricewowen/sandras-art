import { homeSectionAttrs } from '@/components/home/homeBand'

interface AdminShellProps {
  children: React.ReactNode
}

// Page frame for all admin routes after BFF session admin gate passes in layout and middleware.
// HttpOnly JWT cookie is checked server-side. The browser never reads document.cookie for the token.
// Light band matches public marketing sections. Site header carries admin nav.
// No data fetch here. Children own BFF /api/v1 loads for desk lists and forms.
export default function AdminShell({ children }: AdminShellProps) {
  const { className: bandClass } = homeSectionAttrs('light')

  // Container wraps desk pages. Site header carries admin nav links.
  // Children are catalog, desk lists, forms, or settings for the signed-in admin.
  return (
    <div className={`admin-shell ${bandClass}`}>
      <div className="container-page admin-shell__content">{children}</div>
    </div>
  )
}

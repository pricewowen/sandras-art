import { homeSectionAttrs } from '@/components/home/homeBand'

interface AdminShellProps {
  children: React.ReactNode
}

// Page frame for all admin routes after JWT admin gate passes in layout.
// Light band matches public marketing sections. Site header carries admin nav.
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

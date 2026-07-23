import { homeSectionAttrs } from '@/components/home/homeBand'

interface AdminShellProps {
  children: React.ReactNode
}

// Page frame for all admin routes after JWT admin gate passes in layout.
export default function AdminShell({ children }: AdminShellProps) {
  const { className: bandClass } = homeSectionAttrs('light')

  // Container wraps desk pages. Site header carries admin nav links.
  return (
    <div className={`admin-shell ${bandClass}`}>
      <div className="container-page admin-shell__content">{children}</div>
    </div>
  )
}

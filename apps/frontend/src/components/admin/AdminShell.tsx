interface AdminShellProps {
  children: React.ReactNode
}

/** Auth-gated page frame for admin routes (site header carries admin nav). */
export default function AdminShell({ children }: AdminShellProps) {
  return (
    <div className="admin-shell">
      <div className="container-page admin-shell__content">{children}</div>
    </div>
  )
}

import type { Metadata } from 'next'

// Props for the commission detail segment layout wrapper.
type LayoutProps = {
  children: React.ReactNode
  params: Promise<{ id: string }>
}

// Tab title uses the public request number from the route segment.
// SR hex ids become Request SR.... Numeric ids become Request #id.
// AuthGate already required ADMIN in /admin/layout.tsx before this segment.
export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { id } = await params
  // Public SR path or legacy numeric id both work as the browser tab title.
  const title = /^SR[0-9A-Fa-f]{11}$/i.test(id)
    ? `Request ${id.toUpperCase()}`
    : `Request #${id}`
  return { title }
}

// Pass-through layout. Detail UI lives in page.tsx with offer, decline, and claim hops via BFF.
export default function AdminCommissionDetailLayout({ children }: LayoutProps) {
  return children
}

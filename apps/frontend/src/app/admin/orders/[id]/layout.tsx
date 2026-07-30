import type { Metadata } from 'next'

// Props for the order detail segment layout wrapper.
type LayoutProps = {
  children: React.ReactNode
  params: Promise<{ id: string }>
}

// Tab title uses the public order number from the route segment.
// SO hex ids become Order SO.... Numeric ids become Order #id.
// AuthGate already required ADMIN in /admin/layout.tsx before this segment.
export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { id } = await params
  // Public SO path or legacy numeric id both work as the browser tab title.
  const title = /^SO[0-9A-Fa-f]{11}$/i.test(id)
    ? `Order ${id.toUpperCase()}`
    : `Order #${id}`
  return { title }
}

// Pass-through layout. Detail UI lives in page.tsx with claim and status PATCH hops via BFF.
export default function AdminOrderDetailLayout({ children }: LayoutProps) {
  return children
}

import type { Metadata } from 'next'

// Props for the commission detail segment layout wrapper.
type LayoutProps = {
  children: React.ReactNode
  params: Promise<{ id: string }>
}

// Tab title uses the public request number from the route segment.
export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { id } = await params
  const title = /^SR[0-9A-Fa-f]{11}$/i.test(id) ? id.toUpperCase() : `Request #${id}`
  return { title }
}

// Pass-through layout. Detail UI lives in page.tsx.
export default function AdminCommissionDetailLayout({ children }: LayoutProps) {
  return children
}

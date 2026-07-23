import type { Metadata } from 'next'

// Props for the commission detail segment layout wrapper.
type LayoutProps = {
  children: React.ReactNode
  params: Promise<{ id: string }>
}

// Tab title uses commission id from the route segment.
export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { id } = await params
  return { title: `Request #${id}` }
}

// Pass-through layout. Detail UI lives in page.tsx.
export default function AdminCommissionDetailLayout({ children }: LayoutProps) {
  return children
}

import type { Metadata } from 'next'

// Props for the order detail segment layout wrapper.
type LayoutProps = {
  children: React.ReactNode
  params: Promise<{ id: string }>
}

// Tab title uses order id from the route segment.
export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { id } = await params
  return { title: `Order #${id}` }
}

// Pass-through layout. Detail UI lives in page.tsx.
export default function AdminOrderDetailLayout({ children }: LayoutProps) {
  return children
}

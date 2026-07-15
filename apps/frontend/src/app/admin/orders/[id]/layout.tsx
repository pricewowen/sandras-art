import type { Metadata } from 'next'

type LayoutProps = {
  children: React.ReactNode
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { id } = await params
  return { title: `Order #${id}` }
}

export default function AdminOrderDetailLayout({ children }: LayoutProps) {
  return children
}

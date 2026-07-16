import type { Metadata } from 'next'

type LayoutProps = {
  children: React.ReactNode
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { id } = await params
  return { title: `Request #${id}` }
}

export default function AdminCommissionDetailLayout({ children }: LayoutProps) {
  return children
}

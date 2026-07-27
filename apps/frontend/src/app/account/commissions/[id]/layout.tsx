import type { Metadata } from 'next'

type LayoutProps = {
  children: React.ReactNode
  // Next.js async params for the commission public id or numeric id segment.
  params: Promise<{ id: string }>
}

// Browser tab title. SR-prefixed public refs show as Request SR…, else Request #id.
export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { id } = await params
  const title = /^SR[0-9A-Fa-f]{11}$/i.test(id)
    ? `Request ${id.toUpperCase()}`
    : `Request #${id}`
  return { title }
}

// Passthrough layout. Detail page owns getMyCommissionById and checkoutCommission.
export default function AccountCommissionDetailLayout({ children }: LayoutProps) {
  return children
}

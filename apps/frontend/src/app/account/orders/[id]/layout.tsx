import type { Metadata } from 'next'

type LayoutProps = {
  children: React.ReactNode
  // Next.js async params for the order public id or numeric id segment.
  params: Promise<{ id: string }>
}

// Browser tab title. SO-prefixed public refs show as Order SO…, else Order #id.
export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { id } = await params
  const title = /^SO[0-9A-Fa-f]{11}$/i.test(id)
    ? `Order ${id.toUpperCase()}`
    : `Order #${id}`
  return { title }
}

/**
 * Passthrough layout for /account/orders/[id].
 * Detail page owns getMyOrderById (HttpOnly cookie via BFF) and read-only fulfillment cards.
 */
export default function AccountOrderDetailLayout({ children }: LayoutProps) {
  // Parent account layout already enforced the customer session via AuthGate.
  return children
}

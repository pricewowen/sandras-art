import Link from 'next/link'
import type { Metadata } from 'next'

type CommissionDetailPageProps = {
  params: Promise<{ id: string }>
}

export async function generateMetadata({
  params,
}: CommissionDetailPageProps): Promise<Metadata> {
  const { id } = await params
  return { title: `Commission #${id}` }
}

export default async function CommissionDetailPage({ params }: CommissionDetailPageProps) {
  const { id } = await params

  return (
    <div>
      <Link href="/admin/commissions" className="admin-stub-back">
        Back to commission requests
      </Link>
      <header className="page-intro">
        <p className="subheading">Studio desk</p>
        <h1 className="page-intro__title font-display">Commission #{id}</h1>
        <p className="page-intro__lede">
          Client details and status tools are coming soon. Use the list to find and follow up on
          requests.
        </p>
      </header>
    </div>
  )
}

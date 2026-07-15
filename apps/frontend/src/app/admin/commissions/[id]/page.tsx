import Link from 'next/link'

type CommissionDetailPageProps = {
  params: Promise<{ id: string }>
}

export default async function CommissionDetailPage({ params }: CommissionDetailPageProps) {
  const { id } = await params

  return (
    <div>
      <Link href="/admin/commissions" className="admin-stub-back">
        Back to Commission Requests
      </Link>
      <header className="page-intro">
        <p className="subheading">Studio desk</p>
        <h1 className="page-intro__title font-display">Commission #{id}</h1>
        <p className="page-intro__lede">
          This is a placeholder detail view. Full client info, brief, and status tools land in a
          later sprint.
        </p>
      </header>
    </div>
  )
}

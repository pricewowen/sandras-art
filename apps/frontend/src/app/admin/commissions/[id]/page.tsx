type CommissionDetailPageProps = {
  params: Promise<{ id: string }>
}

export default async function CommissionDetailPage({ params }: CommissionDetailPageProps) {
  const { id } = await params

  return (
    <div>
      <h1 className="admin-page-title">Commission #{id}</h1>

      <div>
        <p className="admin-empty">
          This is a placeholder detail view for Sprint 3.
        </p>

        <p className="admin-empty">
          In Sprint 3, this page will show full commission details, including client
          info, artwork description, size, budget, and status updates.
        </p>
      </div>
    </div>
  )
}

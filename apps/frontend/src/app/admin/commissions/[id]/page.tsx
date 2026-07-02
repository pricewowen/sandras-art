type CommissionDetailPageProps = {
  params: { id: string }
}

export default function CommissionDetailPage({ params }: CommissionDetailPageProps) {
    return (
        <div className="p-6">
            <h1 className="text-2xl font-semibold mb-4">
                Commission #{params.id}
            </h1>

            <div className="space-y-2">
                <p className="text-gray-700">
                    This is a placeholder detail view for Sprint 3.
                </p>

                <p className="text-gray-500">
                    In Sprint 3, this page will show full commission details,
                    including client info, artwork description, size, budget,
                    and status updates.
                </p>
            </div>
        </div>
    );
}

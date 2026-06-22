import Link from 'next/link'

export default function ArtworkDetailPage({
  params,
}: {
  params: { id: string }
}) {
  return (
    <div style={{ padding: '48px 32px' }}>
      <h1 style={{ fontSize: '36px', fontWeight: 400, marginBottom: '16px' }}>
        Artwork Detail
      </h1>
      <p style={{ color: 'var(--muted)', marginBottom: '24px' }}>
        Detail view for artwork #{params.id} is not implemented yet.
      </p>
      <Link href="/portfolio" style={{ color: 'var(--bark)' }}>
        Back to Portfolio
      </Link>
    </div>
  )
}

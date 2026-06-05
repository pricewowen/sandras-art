'use client'
import { useState } from 'react'
import Link from 'next/link'

const CATS = ['All', 'Wall Art', 'Tables', 'Commissions']

const WORKS = [
  { name: 'Forest at Dusk',        cat: 'Wall Art',    type: 'Wall Art',    size: '8ft × 4ft' },
  { name: 'River Table No. 3',     cat: 'Tables',      type: 'Table',       size: 'Custom' },
  { name: 'Mosaic Panel II',       cat: 'Commissions', type: 'Commission',  size: '4ft × 4ft' },
  { name: 'Mountain Study',        cat: 'Wall Art',    type: 'Wall Art',    size: '6ft × 3ft' },
  { name: 'Coffee Table I',        cat: 'Tables',      type: 'Table',       size: 'Custom' },
  { name: 'Commissioned Triptych', cat: 'Commissions', type: 'Commission',  size: '3 × 2ft' },
]

const Card = ({ name, type, size }: { name: string; type: string; size: string }) => (
  <div style={{ cursor: 'pointer' }}>
    <div style={{
      aspectRatio: '1', background: '#e0dbd4', marginBottom: '10px',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }} />
    <p style={{ fontSize: '13px', marginBottom: '3px' }}>Name: {name}</p>
    <p style={{ fontSize: '12px', color: 'var(--muted)' }}>Type: {type}</p>
    <p style={{ fontSize: '12px', color: 'var(--muted)' }}>Size: {size}</p>
  </div>
)

export default function PortfolioPage() {
  const [active, setActive] = useState('All')
  const filtered = active === 'All' ? WORKS : WORKS.filter(w => w.cat === active)

  return (
    <div style={{ padding: '48px 32px' }}>
      <h1 style={{ fontSize: '36px', fontWeight: 400, marginBottom: '32px' }}>Portfolio</h1>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '36px' }}>
        {CATS.map(cat => (
          <button key={cat} onClick={() => setActive(cat)} style={{
            padding: '7px 18px', fontSize: '13px', cursor: 'pointer',
            background: active === cat ? 'var(--bark)' : 'transparent',
            color: active === cat ? '#fff' : 'var(--bark)',
            border: `1px solid ${active === cat ? 'var(--bark)' : 'var(--fog)'}`,
          }}>
            {cat}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '28px', marginBottom: '56px' }}>
        {filtered.map(w => <Card key={w.name} {...w} />)}
      </div>

      <div style={{ textAlign: 'center' }}>
        <Link href="/commission" style={{
          display: 'inline-block', padding: '12px 36px', fontSize: '14px',
          border: '1px solid var(--fog)', color: 'var(--bark)',
        }}>
          Request a Commission
        </Link>
      </div>
    </div>
  )
}

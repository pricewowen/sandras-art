'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { href: '/',           label: 'Home' },
  { href: '/portfolio',  label: 'Portfolio' },
  { href: '/commission', label: 'Commission Form' },
  { href: '/contact',    label: 'Contact' },
  { href: '/about',      label: 'About' },
]

export default function Navbar() {
  const pathname = usePathname()
  return (
    <nav style={{ background: '#fff', borderBottom: '1px solid var(--fog)', padding: '0 32px' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '48px', height: '56px' }}>
        <Link href="/" style={{ color: 'var(--bark)', fontSize: '22px', fontStyle: 'italic', marginRight: '8px' }}>
          Sandra&apos;s Art
        </Link>
        {links.map(({ href, label }) => {
          const active = pathname === href
          return (
            <Link key={href} href={href} style={{
              color: 'var(--bark)',
              fontSize: '14px',
              opacity: active ? 1 : 0.5,
              borderBottom: active ? '2px solid var(--bark)' : '2px solid transparent',
              paddingBottom: '2px',
              transition: 'opacity .15s',
            }}>
              {label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

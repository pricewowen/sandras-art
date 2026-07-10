'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const tabs = [
  { label: 'Dashboard', href: '/admin/dashboard' },
  { label: 'Portfolio', href: '/admin/artworks' },
  { label: 'Requests', href: '/admin/commissions' },
] as const

function isTabActive(pathname: string, href: string): boolean {
  if (href === '/admin/dashboard') {
    return pathname === '/admin/dashboard' || pathname === '/admin'
  }
  return pathname === href || pathname.startsWith(`${href}/`)
}

export default function AdminNav() {
  const pathname = usePathname()

  return (
    <nav className="admin-nav" role="tablist" aria-label="Admin sections">
      {tabs.map((tab) => {
        const active = isTabActive(pathname, tab.href)
        return (
          <Link
            key={tab.href}
            href={tab.href}
            role="tab"
            aria-selected={active}
            className={`admin-nav__tab field-control${active ? ' admin-nav__tab--active' : ''}`}
          >
            {tab.label}
          </Link>
        )
      })}
    </nav>
  )
}

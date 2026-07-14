import type { Metadata } from 'next'
import { Lora, Source_Sans_3 } from 'next/font/google'
import { Suspense } from 'react'
import AuthModalRoot from '@/components/auth/AuthModalRoot'
import AdminSiteViewBanner from '@/components/admin/AdminSiteViewBanner'
import Footer from '@/components/layout/Footer'
import Header from '@/components/layout/Header'
import ProtectMedia from '@/components/layout/ProtectMedia'
import SkipLink from '@/components/layout/SkipLink'
import ThemeScript from '@/components/theme/ThemeScript'
import '../globals.css'

/** Site-wide max: two faces only — Lora (display) + Source Sans 3 (UI). Do not add a third. */
const lora = Lora({ subsets: ['latin'], variable: '--font-display', display: 'swap' })
const sourceSans = Source_Sans_3({ subsets: ['latin'], variable: '--font-ui', display: 'swap' })

export const metadata: Metadata = {
  title: {
    default: 'Sandra Armstrong',
    template: '%s | Sandra Armstrong',
  },
  description:
    'Bespoke wall panels, tabletops, and custom wood mosaic installations by Sandra Armstrong in Calgary, Alberta.',
  icons: {
    icon: '/images/brand/favicon.png',
    apple: '/images/brand/favicon.png',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${lora.variable} ${sourceSans.variable}`} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-screen flex-col" suppressHydrationWarning>
        <AuthModalRoot>
          <ProtectMedia />
          <SkipLink />
          <Suspense fallback={<header className="site-header" aria-label="Site header" />}>
            <Header />
          </Suspense>
          <AdminSiteViewBanner />
          <main id="main" className="main-content flex-1">
            {children}
          </main>
          <Footer />
        </AuthModalRoot>
      </body>
    </html>
  )
}

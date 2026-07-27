// Root App Router layout shared by every public and admin page.
import type { Metadata } from 'next'
import { Lora, Source_Sans_3 } from 'next/font/google'
import { Suspense } from 'react'
import AuthModalRoot from '@/components/auth/AuthModalRoot'
import Footer from '@/components/layout/Footer'
import Header from '@/components/layout/Header'
import ProtectMedia from '@/components/layout/ProtectMedia'
import SkipLink from '@/components/layout/SkipLink'
import DevNetworkErrorGuard from '@/components/dev/DevNetworkErrorGuard'
import ThemeScript from '@/components/theme/ThemeScript'
import '../globals.css'

/** Site-wide max: two faces only. Lora (display) + Source Sans 3 (UI). Do not add a third. */
const lora = Lora({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
})
const sourceSans = Source_Sans_3({
  subsets: ['latin'],
  variable: '--font-ui',
  display: 'swap',
})

// Public site origin for absolute metadata URLs (og:image, canonical links).
// Matches the fallback used by sitemap.ts, robots.ts, and AboutPersonSchema.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://sandraarmstrong.com'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Home | Sandra Armstrong',
    template: '%s | Sandra Armstrong',
  },
  description:
      'Handmade wood mosaic wall panels, tabletops, and custom installs by Sandra Armstrong in Calgary, Alberta. Shop available work or request a commission.',
  icons: {
    icon: '/images/brand/favicon-v2.png',
    apple: '/images/brand/favicon-v2.png',
  },
  openGraph: {
    siteName: 'Sandra Armstrong',
    type: 'website',
    locale: 'en_CA',
    images: [
      {
        url: '/images/brand/logo-v2.png',
        width: 512,
        height: 512,
        alt: 'Sandra Armstrong — handmade wood mosaic art',
      },
    ],
  },
}

/**
 * Root chrome for the whole App Router tree.
 * Theme script, auth modal, header, main landmark, and footer wrap every page.
 * Nested layouts only add route-group gates or titles. They do not replace this shell.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning avoids theme and extension attribute mismatches on <html> and <body>.
    <html lang="en" className={`${lora.variable} ${sourceSans.variable}`} suppressHydrationWarning>
      <head>
        {/* Runs before paint so the first frame matches the stored or system theme */}
        <ThemeScript />
      </head>
      <body
        className={`${sourceSans.className} flex min-h-screen flex-col`}
        suppressHydrationWarning
      >
        {/* AuthModalRoot owns modal sign-in and shared auth UI state for the tree. */}
        <AuthModalRoot>
          <DevNetworkErrorGuard />
          <ProtectMedia />
          <SkipLink />
          {/* Header uses searchParams so it sits inside Suspense with a header-shaped fallback */}
          <Suspense fallback={<header className="site-header" aria-label="Site header" />}>
            <Header />
          </Suspense>
          {/* #main is the skip-link target for keyboard users */}
          <main id="main" className="main-content flex-1">
            {children}
          </main>
          <Footer />
        </AuthModalRoot>
      </body>
    </html>
  )
}

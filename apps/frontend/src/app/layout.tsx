// Root App Router layout shared by every public and admin page.
// Mounts ThemeScript in <head> before paint, then auth modal, header, #main, and footer.
// Nested layouts only add route-group gates or document titles. They do not replace this shell.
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
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
  siteViewport,
} from '@/lib/seo/siteMetadata'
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

// Mobile browser chrome + scaling. Exported separately from metadata (Next App Router).
export const viewport = siteViewport

// Default SEO for routes that do not export their own metadata.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `Home | ${SITE_NAME}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: 'art',
  keywords: [
    'Sandra Armstrong',
    'wood mosaic',
    'Calgary art',
    'handmade wall art',
    'custom wood commission',
    'Alberta artist',
  ],
  icons: {
    icon: '/images/brand/favicon-v2.png',
    apple: '/images/brand/favicon-v2.png',
  },
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    url: '/',
    siteName: SITE_NAME,
    locale: 'en_CA',
    type: 'website',
    images: [{ ...DEFAULT_OG_IMAGE }],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE.url],
  },
  formatDetection: {
    telephone: false,
    address: false,
    email: false,
  },
}

/**
 * Root chrome for the whole App Router tree.
 * ThemeScript runs in <head> before paint. Auth modal, header, main landmark, and footer wrap every page.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning avoids theme and extension attribute mismatches on <html> and <body>.
    <html lang="en" className={`${lora.variable} ${sourceSans.variable}`} suppressHydrationWarning>
      <head>
        {/* ThemeScript must stay in <head> so data-theme is set before first paint */}
        <ThemeScript />
      </head>
      <body
        className={`${sourceSans.className} flex min-h-screen flex-col`}
        suppressHydrationWarning
      >
        {/* AuthModalRoot owns modal sign-in and shared auth UI state for the tree. */}
        <AuthModalRoot>
          {/* Dev only soft-fail overlay guard. Renders null in production builds. */}
          <DevNetworkErrorGuard />
          {/* Soft block on image and video context menu / drag. Not DRM. */}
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

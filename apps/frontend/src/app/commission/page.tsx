import type { Metadata } from 'next'
import StaffCommerceGate from '@/components/auth/StaffCommerceGate'
import CommissionForm from '@/components/commission/CommissionForm'
import { homeSectionAttrs } from '@/components/home/homeBand'
import ScrollReveal from '@/components/ui/ScrollReveal'

// SEO metadata for the public commission request page.
export const metadata: Metadata = {
  title: 'Request a commission',
  description:
      'Request a custom wood mosaic from Sandra Armstrong. Share your brief for wall panels, tables, or installations made for your space.',
  openGraph: {
    title: 'Request a Commission | Sandra Armstrong',
    description:
        'Request a custom wood mosaic piece from Sandra Armstrong — wall panels, tables, or installations made for your space.',
    images: [{ url: '/images/brand/logo-v2.png', alt: 'Sandra Armstrong' }],
  },
}

/**
 * Public commission request page.
 * Data hop: CommissionForm then validate then map then submitCommission then optional image upload.
 * Guest submitters later track or pay via /request/access/[token] email links.
 */
export default function CommissionPage() {
  // Light band matches other public marketing and form pages.
  const { className: bandClass } = homeSectionAttrs('light')

  // StaffCommerceGate swaps the form for an unavailable shell when an admin JWT is present.
  return (
    <StaffCommerceGate
      title="Staff accounts cannot request commissions"
      secondaryHref="/about"
      secondaryLabel="Learn about commissions"
    >
      <section className={bandClass}>
        <div className="container-page">
          <ScrollReveal variant="fade-up">
            <header className="page-intro">
              <p className="subheading">Custom work</p>
              <h1 className="page-intro__title font-display">Request a commission</h1>
              <p className="page-intro__lede">
                Tell me about your piece. A few steps to start the conversation.
              </p>
            </header>
          </ScrollReveal>

          <ScrollReveal variant="fade-up" delay={80}>
            {/* Page shell only. CommissionForm owns validate, map, submitCommission, and upload. */}
            <CommissionForm />
          </ScrollReveal>
        </div>
      </section>
    </StaffCommerceGate>
  )
}

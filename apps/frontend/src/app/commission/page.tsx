import type { Metadata } from 'next'
import CommissionForm from '@/components/commission/CommissionForm'
import { homeSectionAttrs } from '@/components/home/homeBand'
import ScrollReveal from '@/components/ui/ScrollReveal'

// SEO metadata for the public commission request page.
export const metadata: Metadata = {
  title: 'Request a commission',
  description:
    'Request a custom wood mosaic from Sandra Armstrong. Share your brief for wall panels, tables, or installations made for your space.',
}

export default function CommissionPage() {
  const { className: bandClass } = homeSectionAttrs('light')

  return (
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
  )
}

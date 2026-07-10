import type { Metadata } from 'next'
import CommissionForm from '@/components/commission/CommissionForm'
import { homeSectionAttrs } from '@/components/home/homeBand'
import ScrollReveal from '@/components/ui/ScrollReveal'

export const metadata: Metadata = {
  title: 'Request a Commission',
  description:
    'Request a custom wood mosaic commission from Sandra Armstrong in Calgary. Share your project brief for wall panels, tables, or installations.',
}

export default function CommissionPage() {
  const { className: bandClass } = homeSectionAttrs('light')

  return (
    <section className={bandClass}>
      <div className="container-page">
        <ScrollReveal variant="fade-up">
          <header className="commission-page__header">
            <p className="subheading">Custom work</p>
            <h1 className="commission-page__title font-display">Request a commission</h1>
            <p className="commission-page__lede">
              Tell Sandra about the piece you have in mind. A few short steps is all it takes to
              get the conversation started.
            </p>
          </header>
        </ScrollReveal>

        <ScrollReveal variant="fade-up" delay={80}>
          <CommissionForm />
        </ScrollReveal>
      </div>
    </section>
  )
}

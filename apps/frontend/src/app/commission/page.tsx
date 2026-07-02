import type { Metadata } from 'next'
import CommissionForm from '@/components/commission/CommissionForm'
import { homeSectionAttrs } from '@/components/home/homeBand'
import ScrollReveal from '@/components/ui/ScrollReveal'

export const metadata: Metadata = {
  title: 'Request a Commission',
  description:
    'Request a custom wood mosaic commission from Sandra Armstrong in Calgary. Share your project brief for wall panels, tables, or installations.',
}

const briefPoints = [
  {
    title: 'Custom artwork',
    copy: 'Wall panels, tabletops, and functional pieces made from natural wood cross-sections.',
  },
  {
    title: 'Typical timeline',
    copy: 'Most commissions take 1 to 3 weeks depending on size, materials, and complexity.',
  },
  {
    title: 'Pricing guide',
    copy: 'Projects often range from $150 to $600+ based on dimensions, wood species, and detail.',
  },
  {
    title: 'Ready-made options',
    copy: 'Browse the Portfolio and Shop if you prefer an existing studio piece.',
  },
]

export default function CommissionPage() {
  const { className: bandClass } = homeSectionAttrs('light')

  return (
    <section className={`${bandClass} commission-page`}>
      <div className="container-page commission-page__inner">
        <ScrollReveal variant="fade-up">
          <header className="commission-page__header">
            <p className="subheading">Custom work</p>
            <h1 className="commission-page__title font-display">Request a commission</h1>
            <p className="commission-page__lede">
              Share your project brief in a few guided steps, with the same clarity you would
              expect when placing a custom order online.
            </p>
          </header>
        </ScrollReveal>

        <div className="commission-page__layout">
          <ScrollReveal variant="fade-up" delay={80} className="commission-page__aside">
            <aside className="commission-brief" aria-labelledby="commission-brief-heading">
              <h2 id="commission-brief-heading" className="commission-brief__title font-display">
                Before you begin
              </h2>
              <ul className="commission-brief__list">
                {briefPoints.map((point) => (
                  <li key={point.title} className="commission-brief__item">
                    <h3 className="commission-brief__item-title">{point.title}</h3>
                    <p className="commission-brief__item-copy">{point.copy}</p>
                  </li>
                ))}
              </ul>
            </aside>
          </ScrollReveal>

          <ScrollReveal variant="fade-up" delay={120}>
            <CommissionForm />
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}

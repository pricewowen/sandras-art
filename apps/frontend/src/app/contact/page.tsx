import type { Metadata } from 'next'
import Link from 'next/link'
import HomeHero from '@/components/home/HomeHero'
import { homeSectionAttrs } from '@/components/home/homeBand'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { contactInfo } from '@/lib/data/contact'

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Contact Sandra Armstrong in Calgary for commissions, shop questions, studio visits by appointment, and press inquiries.',
}

const channels = [
  {
    label: 'Email',
    value: contactInfo.email,
    href: `mailto:${contactInfo.email}`,
  },
  {
    label: 'Phone',
    value: contactInfo.phoneDisplay,
    href: `tel:${contactInfo.phone}`,
  },
  {
    label: 'Instagram',
    value: contactInfo.instagramHandle,
    href: contactInfo.instagramUrl,
    external: true,
  },
] as const

const messageTips = [
  {
    title: 'What you need',
    copy: 'Say whether this is about a commission, a shop piece, or a studio visit in the first line.',
  },
  {
    title: 'Size & place',
    copy: 'Rough dimensions and where the piece will live help me advise on materials and mounting.',
  },
  {
    title: 'Timeline',
    copy: 'Share a target date or season. Custom work often needs lead time beyond a few weeks.',
  },
  {
    title: 'Budget range',
    copy: 'A range is enough. It keeps the first reply useful and avoids back-and-forth guessing.',
  },
]

const faqs = [
  {
    question: 'What payment methods do you accept?',
    answer:
      'I accept Helcim only. Shop orders are paid through Helcim at checkout. Commission payments are also processed through Helcim once the project is approved.',
  },
  {
    question: 'When do I pay for a commission?',
    answer:
      'Payment is due after I review and approve your commission details. Once approved, you pay through Helcim to confirm the project and begin studio work.',
  },
  {
    question: 'How long do commissions usually take?',
    answer:
      'Most commissions take several weeks from approval to completion. Exact timing depends on the size of the piece, the materials involved, and how full the studio schedule is.',
  },
  {
    question: 'Do you ship, or can I pick up in Calgary?',
    answer:
      'Both options are available. You can pick up finished work at the Calgary studio by appointment, or arrange shipping. Shipping cost depends on the size of the piece and where it is going.',
  },
]

const mapEmbedSrc = `https://maps.google.com/maps?q=${encodeURIComponent(contactInfo.location)}&z=15&output=embed`

export default function ContactPage() {
  const lightBand = homeSectionAttrs('light').className
  const darkBand = homeSectionAttrs('dark').className

  return (
    <div>
      <HomeHero
        image="/images/studio/artist-workbench.png"
        imageAlt="Sandra Armstrong at her wood mosaic workbench in the Calgary studio"
        subtitle="Calgary studio"
        title="Sandra Armstrong"
        description="Commissions, shop questions, and studio visits. Reach out directly or start a custom request."
        href="/commission"
        ctaLabel="Request a commission"
        secondaryCta={{
          href: `mailto:${contactInfo.email}`,
          label: 'Email me',
        }}
        height="550"
        align="center"
        titleAs="h1"
      />

      {/* light */}
      <section className={lightBand} aria-labelledby="contact-reach-heading">
        <div className="container-page">
          <div className="contact-reach">
            <ScrollReveal variant="fade-up">
              <div className="contact-reach__info">
                <header className="contact-reach__header">
                  <p className="subheading">Reach Sandra</p>
                  <h2 id="contact-reach-heading" className="page-intro__title font-display">
                    Contact
                  </h2>
                  <p className="page-intro__lede">
                    Email and phone come straight to me. I usually reply in 1 to 3 business days.
                  </p>
                </header>

                <ul className="contact-channels">
                  {channels.map((channel) => (
                    <li key={channel.label} className="contact-channels__item">
                      <span className="contact-channels__label">{channel.label}</span>
                      <a
                        href={channel.href}
                        className="contact-channels__value contact-channels__value--link"
                        {...('external' in channel && channel.external
                          ? { target: '_blank', rel: 'noopener noreferrer' }
                          : {})}
                      >
                        {channel.value}
                      </a>
                    </li>
                  ))}
                  <li className="contact-channels__item">
                    <span className="contact-channels__label">Location</span>
                    <span className="contact-channels__value">{contactInfo.location}</span>
                  </li>
                  <li className="contact-channels__item">
                    <span className="contact-channels__label">Hours</span>
                    <span className="contact-channels__value">{contactInfo.hours}</span>
                  </li>
                </ul>
              </div>
            </ScrollReveal>

            <ScrollReveal variant="fade-up" delay={100} className="contact-reach__map-reveal">
              <div className="contact-reach__map">
                <iframe
                  title={`Map of ${contactInfo.location}`}
                  src={mapEmbedSrc}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* dark */}
      <section className={darkBand} aria-labelledby="contact-visit-heading">
        <div className="container-page">
          <div className="contact-visit">
            <ScrollReveal variant="fade-up">
              <header className="contact-visit__header">
                <p className="subheading">In person</p>
                <h2 id="contact-visit-heading" className="contact-visit__title font-display">
                  Studio visits
                </h2>
                <p className="contact-visit__lede">
                  Visits are by appointment. See materials and finished work before you commission
                  or buy.
                </p>
              </header>
            </ScrollReveal>

            <ScrollReveal variant="fade-up" delay={80}>
              <ul className="contact-visit__grid">
                <li>
                  <h3 className="contact-visit__item-title font-display">How to book</h3>
                  <p className="contact-visit__item-copy">
                    Email or call with a few preferred dates and times during studio hours. I&apos;ll
                    confirm what works and send details for your visit.
                  </p>
                </li>
                <li>
                  <h3 className="contact-visit__item-title font-display">How long it takes</h3>
                  <p className="contact-visit__item-copy">
                    Plan on about 45 to 60 minutes. That gives enough time to look at pieces, talk
                    through materials, and ask questions without feeling rushed.
                  </p>
                </li>
                <li>
                  <h3 className="contact-visit__item-title font-display">What to expect</h3>
                  <p className="contact-visit__item-copy">
                    A walkthrough of process and materials, time with work in progress or available
                    originals, and space to discuss your project or space.
                  </p>
                </li>
                <li>
                  <h3 className="contact-visit__item-title font-display">Getting here</h3>
                  <p className="contact-visit__item-copy">
                    The studio is at {contactInfo.location}. Street parking is usually available
                    nearby on 9 Ave SE. Bring photos of your space if you want placement advice.
                  </p>
                </li>
              </ul>
            </ScrollReveal>

            <ScrollReveal variant="fade-up" delay={120}>
              <div className="contact-visit__actions">
                <a
                  href={`mailto:${contactInfo.email}?subject=Studio%20visit%20request`}
                  className="btn-pill btn-pill--primary"
                >
                  Request a visit
                </a>
                <a href={`tel:${contactInfo.phone}`} className="btn-pill btn-pill--secondary">
                  Call {contactInfo.phoneDisplay}
                </a>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* light */}
      <section className={lightBand} aria-labelledby="contact-tips-heading">
        <div className="container-page">
          <ScrollReveal variant="fade-up">
            <header className="contact-section-header">
              <p className="subheading">Better replies</p>
              <h2 id="contact-tips-heading" className="contact-section-header__title font-display">
                What to include in your message
              </h2>
              <p className="contact-section-header__lede">
                A few details up front mean better answers. The commission form collects this for
                custom work.
              </p>
            </header>
          </ScrollReveal>

          <ul className="contact-tips">
            {messageTips.map((tip, index) => (
              <li key={tip.title}>
                <ScrollReveal variant="fade-up" delay={index * 60} once>
                  <article className="contact-tip">
                    <span className="contact-tip__index" aria-hidden>
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <h3 className="contact-tip__title font-display">{tip.title}</h3>
                    <p className="contact-tip__copy">{tip.copy}</p>
                  </article>
                </ScrollReveal>
              </li>
            ))}
          </ul>

          <ScrollReveal variant="fade-up" delay={200}>
            <div className="contact-tips__actions">
              <Link href="/commission" className="btn-pill btn-pill--primary">
                Start a commission request
              </Link>
              <a href={`mailto:${contactInfo.email}`} className="btn-pill btn-pill--secondary">
                Email me
              </a>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* dark */}
      <section className={darkBand} aria-labelledby="contact-faq-heading">
        <div className="container-page">
          <ScrollReveal variant="fade-up">
            <header className="contact-section-header">
              <p className="subheading">Before you write</p>
              <h2 id="contact-faq-heading" className="contact-section-header__title font-display">
                Common questions
              </h2>
              <p className="contact-section-header__lede">
                Quick answers before you reach out.
              </p>
            </header>
          </ScrollReveal>

          <ul className="contact-faq">
            {faqs.map((faq, index) => (
              <li key={faq.question}>
                <ScrollReveal variant="fade-up" delay={index * 50} once>
                  <article className="contact-faq__item">
                    <h3 className="contact-faq__question font-display">{faq.question}</h3>
                    <p className="contact-faq__answer">{faq.answer}</p>
                  </article>
                </ScrollReveal>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}

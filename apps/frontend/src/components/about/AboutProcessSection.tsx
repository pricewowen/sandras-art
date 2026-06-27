import Image from 'next/image'
import { homeSectionAttrs } from '@/components/home/homeBand'
import ScrollReveal from '@/components/ui/ScrollReveal'

const processSteps = [
  {
    title: 'Select the wood',
    copy: 'Each tree cookie is chosen for grain, tone, and size to fit the overall composition.',
    image: '/images/process/wood-selection.png',
    alt: 'Hands sorting tree-ring wood slices on a workbench',
  },
  {
    title: 'Assemble the mosaic',
    copy: 'Slices are arranged by hand into the final pattern before gaps are filled and secured.',
    image: '/images/process/mosaic-assembly.png',
    alt: 'Close-up of hands placing wood slices into a mosaic panel',
  },
  {
    title: 'Finish and polish',
    copy: 'The surface is sanded smooth and sealed for durability, bringing out the natural rings.',
    image: '/images/process/surface-finishing.png',
    alt: 'Sanding a finished wood mosaic panel in the studio',
  },
]

export default function AboutProcessSection() {
  const { className: bandClass } = homeSectionAttrs('dark')

  return (
    <section className={`${bandClass} about-process`} aria-labelledby="about-process-heading">
      <div className="container-page">
        <ScrollReveal variant="fade-up">
          <header className="about-section-header">
            <p className="subheading">The studio process</p>
            <h2 id="about-process-heading" className="about-section-header__title font-display">
              How a piece is made
            </h2>
            <p className="about-section-header__lede">
              From salvaged tree-ring cross-sections to a finished panel, each work is built by
              hand in Sandra&apos;s Calgary studio.
            </p>
          </header>
        </ScrollReveal>

        <ol className="about-process-list">
          {processSteps.map((step, index) => {
            const imageFirst = index % 2 === 0
            const imageVariant = imageFirst ? 'slide-left' : 'slide-right'
            const textVariant = imageFirst ? 'slide-right' : 'slide-left'

            const imageBlock = (
              <div className="feature-row__images">
                <div className="feature-row__first-image">
                  <div className="media-hover relative aspect-[4/3] w-full">
                    <Image
                      src={step.image}
                      alt={step.alt}
                      fill
                      className="object-cover"
                      sizes="(min-width: 769px) 50vw, 100vw"
                    />
                  </div>
                </div>
              </div>
            )

            const textBlock = (
              <div className="feature-row__text feature-row__text--left text-left">
                <p className="subheading">Step {index + 1}</p>
                <h3 className="about-process-step__title font-display">{step.title}</h3>
                <p className="about-process-step__copy">{step.copy}</p>
              </div>
            )

            return (
              <li key={step.title} className="about-process-list__item">
                <div className="feature-row">
                  {imageFirst ? (
                    <>
                      <ScrollReveal variant={imageVariant}>{imageBlock}</ScrollReveal>
                      <ScrollReveal variant={textVariant} delay={120}>
                        {textBlock}
                      </ScrollReveal>
                    </>
                  ) : (
                    <>
                      <ScrollReveal variant={textVariant}>{textBlock}</ScrollReveal>
                      <ScrollReveal variant={imageVariant} delay={120}>
                        {imageBlock}
                      </ScrollReveal>
                    </>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

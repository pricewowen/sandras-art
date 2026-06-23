import Image from 'next/image'
import SectionHeader from '@/components/ui/SectionHeader'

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

const clientBlocks = [
  {
    title: 'Species',
    copy: 'Homeowners, designers, and businesses seeking one-of-a-kind wood art.',
  },
  {
    title: 'Origin',
    copy: 'Calgary and across Alberta — local studio visits welcome by appointment.',
  },
  {
    title: 'Character',
    copy: 'Clients who value natural materials, craft, and pieces with a story.',
  },
]

const materials = [
  { material: 'Walnut', source: 'Local salvage', finish: 'Satin seal' },
  { material: 'Birch', source: 'Regional suppliers', finish: 'Matte oil' },
  { material: 'Epoxy', source: 'Low-VOC resin', finish: 'Gloss inlay' },
]

export default function AboutPage() {
  return (
    <>
      <section className="section-gap">
        <div className="container-page">
          <div className="feature-row">
            <div className="feature-row__text">
              <p className="subheading">About</p>
              <h1 className="font-display text-4xl">Sandra Armstrong</h1>
              <p className="mt-6 max-w-prose text-base leading-relaxed">
                Sandra Armstrong creates wood mosaic art from tree-ring cross-sections —
                wall panels, furniture inlays, and custom installations rooted in Calgary.
              </p>
              <p className="mt-4 max-w-prose text-base leading-relaxed">
                Each piece begins with salvaged and sustainably sourced wood, shaped by
                hand into patterns that celebrate growth, texture, and the warmth of
                natural materials.
              </p>
            </div>
            <div className="feature-row__images">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-md">
                <Image
                  src="/images/studio/artist-workbench.png"
                  alt="Sandra Armstrong working with wood mosaic pieces in her studio"
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-gap section-alt">
        <div className="container-page">
          <SectionHeader title="How a Piece is Made" />
          <ol className="space-y-12">
            {processSteps.map((step, index) => (
              <li key={step.title} className="feature-row">
                <div className={`feature-row__images${index % 2 === 1 ? ' md:order-2' : ''}`}>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-md">
                    <Image
                      src={step.image}
                      alt={step.alt}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  </div>
                </div>
                <div className={`feature-row__text${index % 2 === 1 ? ' md:order-1' : ''}`}>
                  <p className="subheading">Step {index + 1}</p>
                  <h3 className="mt-2 font-display text-2xl font-semibold">{step.title}</h3>
                  <p className="mt-3 max-w-prose text-base">{step.copy}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-gap">
        <div className="container-page">
          <SectionHeader title="Who Sandra Works With" />
          <div className="grid gap-6 md:grid-cols-3">
            {clientBlocks.map((block) => (
              <div key={block.title} className="card-border p-6 text-center">
                <h3 className="font-display text-xl font-semibold">{block.title}</h3>
                <p className="mt-3 text-base leading-relaxed">{block.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-gap section-alt">
        <div className="container-page">
          <SectionHeader title="Materials" />

          <div className="hidden overflow-hidden rounded-md border border-border md:block">
            <table className="w-full text-left text-base">
              <thead>
                <tr className="border-b border-border">
                  <th className="p-4 font-semibold">Material</th>
                  <th className="p-4 font-semibold">Source</th>
                  <th className="p-4 font-semibold">Finish</th>
                </tr>
              </thead>
              <tbody>
                {materials.map((row) => (
                  <tr key={row.material} className="border-b border-border last:border-0">
                    <td className="p-4">{row.material}</td>
                    <td className="p-4">{row.source}</td>
                    <td className="p-4">{row.finish}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-4 md:hidden">
            {materials.map((row) => (
              <div key={row.material} className="card-border p-4">
                <p className="font-semibold">{row.material}</p>
                <p className="mt-2 text-base">Source: {row.source}</p>
                <p className="mt-1 text-base">Finish: {row.finish}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

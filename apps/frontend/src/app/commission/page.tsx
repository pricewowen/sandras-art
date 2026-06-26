import CommissionForm from '@/components/commission/CommissionForm'

export default function CommissionPage() {
  return (
    <section className="section-gap">
      <div className="container-page form-column">
        <h1 className="font-display text-4xl">Request a Commission</h1>
        <p className="mt-3 max-w-prose text-base">
          Tell Sandra about your project. Required fields are marked with an asterisk.
        </p>

        {/* Service Clarity Section */}
        <div className="space-y-3 mt-6 max-w-prose text-base">
  <h2 className="text-xl font-semibold">Before You Request</h2>

  <ul className="list-disc pl-5 space-y-2">
    <li><strong>Custom Wood Mosaic Artwork:</strong> Wall panels, tabletops, and functional art made from natural wood cross‑sections.</li>
    <li><strong>Ready‑Made Pieces:</strong> Available in the Portfolio and Shop sections if you prefer existing designs.</li>
    <li><strong>Timeline:</strong> Most commissions take 1–3 weeks depending on size and complexity.</li>
    <li><strong>Pricing:</strong> Typical range $150–$600 based on dimensions, materials, and detail.</li>
  </ul>
</div>


        <div className="mt-10">
          <CommissionForm />
        </div>
      </div>
    </section>
  )
}

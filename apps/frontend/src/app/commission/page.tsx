import CommissionForm from '@/components/commission/CommissionForm'

export default function CommissionPage() {
  return (
    <section className="section-gap">
      <div className="container-page form-column">
        <h1 className="font-display text-4xl">Request a Commission</h1>
        <p className="mt-3 max-w-prose text-base">
          Tell Sandra about your project. Required fields are marked with an asterisk.
        </p>
        <div className="mt-10">
          <CommissionForm />
        </div>
      </div>
    </section>
  )
}

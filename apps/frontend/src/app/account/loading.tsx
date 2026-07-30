// Lightweight account segment loading shell shown while a child route suspense boundary resolves.
// Does not fetch profile, orders, or commissions. Those loads happen in the page clients via BFF.
// Session gate already ran in account/layout.tsx via AuthGate and the HttpOnly jwt cookie.
export default function AccountLoading() {
  return (
    <section className="section-gap">
      <div className="container-page">
        <p className="page-intro__lede" aria-live="polite">
          Loading account…
        </p>
      </div>
    </section>
  )
}

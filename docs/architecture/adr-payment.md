# ADR-002: Payment Provider

**Status:** Accepted  
**Date:** 2026-07-19  
**Updated:** 2026-07-23 — Commission acceptance payment (full offer) in commission-service; shop checkout unchanged  
**Deciders:** Shiyun Li, Price Owen, Team  
**Related:** PROJ-236, PROJ-261  

---

## Context

Sandra Armstrong requires online payment for:

1. Shop purchases (`POST /artworks/:id/checkout` in artwork-service)
2. Commission acceptance — customer pays the **full admin offer** to start work (`POST /commissions/:id/checkout` in commission-service)

Constraints:

- Adapter pattern so local/CI can run without live charges
- MVP: stub when no Stripe key; Stripe Checkout when `STRIPE_SECRET_KEY` is set
- Keep card data off our servers (hosted Checkout)
- Commission “deposit” in product language means this **acceptance payment** (full quote), not a partial % hold

---

## Decision

**Chosen: Stripe Checkout (hosted redirect)**

- Backend creates a Checkout Session and returns `checkoutUrl`
- Browser redirects to Stripe; success/cancel return to `/checkout/success` and `/checkout/cancel`
- Non-blank `STRIPE_SECRET_KEY` → `StripePaymentAdapter`
- Missing/blank key → `LoggingPaymentAdapter` (no charge)
  - Shop: logs only
  - Commission: service marks `paid_at` and status `In Progress` immediately (no webhook needed for local demo)

Helcim was previously considered and is **not** used in this codebase.

Payment adapters are duplicated in artwork-service and commission-service (same env vars). No shared payment library for MVP.

---

## Adapter layout

```
PaymentPort  (wired in PaymentConfig per service)
  ├── LoggingPaymentAdapter   ← stripe.secret-key blank / unset
  └── StripePaymentAdapter    ← stripe.secret-key set
```

Commission webhook: `POST /commissions/payments/webhook` (Stripe signature).  
Shop webhook: artwork-service payments path (unchanged).

---

## Environment variables

| Variable | Notes |
|---|---|
| `STRIPE_SECRET_KEY` | When set, enables Stripe Checkout; when unset, logging stub |
| `STRIPE_SUCCESS_URL` | Default `http://localhost:3000/checkout/success` |
| `STRIPE_CANCEL_URL` | Default `http://localhost:3000/checkout/cancel` |
| `STRIPE_WEBHOOK_SECRET` | Verifies Stripe webhook signatures |

---

## Consequences

**Positive**

- Fast to test with Stripe test keys
- Hosted Checkout keeps PCI scope on Stripe
- Simple frontend: redirect on `checkoutUrl`
- No separate `PAYMENT_MODE` flag
- Commission work starts only after payment

**Risks / follow-ups**

- Fee pass-through / Alberta ISCR disclosure still needs correct Terms + Stripe fee configuration
- Confirm production Stripe account and webhook URLs for both shop and commission before go-live
- Partial deposits / progress invoices remain out of scope

---

## Related

- [Stripe Checkout docs](https://stripe.com/docs/payments/checkout)
- Local checklist: [stripe-local-checkout.md](../devops/stripe-local-checkout.md)
- Artwork checkout: `ArtworkController` + `PaymentConfig`
- Commission offer/checkout: `CommissionController` + commission-service `PaymentConfig`

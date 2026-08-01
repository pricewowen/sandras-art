# ADR-002: Payment Provider

**Status:** Accepted  
**Date:** 2026-07-19  
**Updated:** 2026-07-30 — Shared `libs/common-payment`; fail-closed stub via `APP_PAYMENTS_ALLOW_STUB`  
**Deciders:** Shiyun Li, Price Owen, Team  
**Related:** PROJ-236, PROJ-261  

---

## Context

Sandra Armstrong requires online payment for:

1. Shop purchases (`POST /artworks/:id/checkout` in artwork-service)
2. Commission acceptance — customer pays the **full admin offer** to start work (`POST /commissions/:id/checkout` in commission-service)

Constraints:

- Adapter pattern so local/CI can run without live charges
- Explicit stub only when allowed: `APP_PAYMENTS_ALLOW_STUB=true` and no `STRIPE_SECRET_KEY`
- Stripe Checkout when `STRIPE_SECRET_KEY` is set
- Keep card data off our servers (hosted Checkout)
- Commission “deposit” in product language means this **acceptance payment** (full quote), not a partial % hold

---

## Decision

**Chosen: Stripe Checkout (hosted redirect)**

- Backend creates a Checkout Session and returns `checkoutUrl`
- Browser redirects to Stripe; success/cancel return to `/checkout/success` and `/checkout/cancel`
- Non-blank `STRIPE_SECRET_KEY` → `StripePaymentAdapter` (from `libs/common-payment`)
- Missing/blank key **and** `APP_PAYMENTS_ALLOW_STUB=true` → `LoggingPaymentAdapter` (no charge)
  - Shop: logs only
  - Commission: service marks `paid_at` and status `In Progress` immediately (no webhook needed for local demo)
- Missing/blank key **and** stub not allowed → service fails closed at startup (Azure must set `STRIPE_SECRET_KEY`)

Helcim was previously considered and is **not** used in this codebase.

Checkout session creation and related payment types live in **`libs/common-payment`**. Each service still has a thin `PaymentConfig` / `PaymentPort` wiring bean. Do not duplicate Stripe SDK setup per service.

---

## Adapter layout

```
libs/common-payment
  PaymentPort
    ├── LoggingPaymentAdapter   ← APP_PAYMENTS_ALLOW_STUB=true and stripe key blank
    └── StripePaymentAdapter    ← stripe.secret-key set

artwork-service / commission-service PaymentConfig wires the bean
```

Commission webhook: `POST /commissions/payments/webhook` (Stripe signature).  
Shop webhook: artwork-service payments path (unchanged).

---

## Environment variables

| Variable | Notes |
|---|---|
| `STRIPE_SECRET_KEY` | When set, enables Stripe Checkout. Required in Azure when stub is off. |
| `APP_PAYMENTS_ALLOW_STUB` | Local/CI only. Set `true` to allow `LoggingPaymentAdapter` without a Stripe key. Leave unset/`false` in Azure. |
| `STRIPE_SUCCESS_URL` | Default `http://localhost:3000/checkout/success` |
| `STRIPE_CANCEL_URL` | Default `http://localhost:3000/checkout/cancel` |
| `STRIPE_WEBHOOK_SECRET` | Verifies Stripe webhook signatures |

---

## Consequences

**Positive**

- Fast to test with Stripe test keys
- Hosted Checkout keeps PCI scope on Stripe
- Simple frontend: redirect on `checkoutUrl`
- Shared payment library avoids drift between shop and commission
- Fail-closed Azure config prevents silent “paid” stubs in prod
- Commission work starts only after payment

**Risks / follow-ups**

- Fee pass-through / Alberta ISCR disclosure still needs correct Terms + Stripe fee configuration
- Confirm production Stripe account and webhook URLs for both shop and commission before go-live
- Partial deposits / progress invoices remain out of scope

---

## Related

- [Stripe Checkout docs](https://stripe.com/docs/payments/checkout)
- Local checklist: [stripe-local.md](../ops/stripe-local.md)
- Shared lib: `libs/common-payment`
- Artwork checkout: `ArtworkController` + `PaymentConfig`
- Commission offer/checkout: `CommissionController` + commission-service `PaymentConfig`

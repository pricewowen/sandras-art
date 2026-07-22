# ADR-002: Payment Provider

**Status:** Accepted  
**Date:** 2026-07-19  
**Updated:** 2026-07-22 — Stripe selected as the sole live provider; secret key selects adapter (Helcim removed)  
**Deciders:** Shiyun Li, Price Owen, Team  
**Related:** PROJ-236, PROJ-261  

---

## Context

Sandra Armstrong requires online payment for shop purchases (`POST /artworks/:id/checkout`). Commission deposits may follow later.

Constraints:

- Adapter pattern so local/CI can run without live charges
- MVP: stub when no Stripe key; Stripe Checkout when `STRIPE_SECRET_KEY` is set
- Keep card data off our servers (hosted Checkout)

---

## Decision

**Chosen: Stripe Checkout (hosted redirect)**

- Backend creates a Checkout Session and returns `checkoutUrl`
- Browser redirects to Stripe; success/cancel return to `/checkout/success` and `/checkout/cancel`
- Non-blank `STRIPE_SECRET_KEY` → `StripePaymentAdapter`
- Missing/blank key → `LoggingPaymentAdapter` (no charge)

Helcim was previously considered and is **not** used in this codebase.

---

## Adapter layout

```
PaymentPort  (wired in PaymentConfig)
  ├── LoggingPaymentAdapter   ← stripe.secret-key blank / unset
  └── StripePaymentAdapter    ← stripe.secret-key set
```

---

## Environment variables

| Variable | Notes |
|---|---|
| `STRIPE_SECRET_KEY` | When set, enables Stripe Checkout; when unset, logging stub |
| `STRIPE_SUCCESS_URL` | Default `http://localhost:3000/checkout/success` |
| `STRIPE_CANCEL_URL` | Default `http://localhost:3000/checkout/cancel` |

---

## Consequences

**Positive**

- Fast to test with Stripe test keys
- Hosted Checkout keeps PCI scope on Stripe
- Simple frontend: redirect on `checkoutUrl`
- No separate `PAYMENT_MODE` flag

**Risks / follow-ups**

- Fee pass-through / Alberta ISCR disclosure still needs correct Terms + Stripe fee configuration
- Order create + mark-sold after payment still to be wired (webhooks)
- Confirm production Stripe account and webhook strategy before go-live

---

## Related

- [Stripe Checkout docs](https://stripe.com/docs/payments/checkout)
- Local checklist: [stripe-local-checkout.md](../devops/stripe-local-checkout.md)
- Artwork checkout: `ArtworkController` + `PaymentConfig`

# ADR-002: Payment Integration Approach

**Project:** Capstone Project - Sandra's Art (PROJ-3)  
**Status:** Accepted  
**Deciders:** Owen Price, Shiyun Li  
**Date:** 2026-07-14  
**Updated:** 2026-07-19 — Helcim API research complete  
**PROJ:** PROJ-236, PROJ-261

---

## Context

Sandra's Art requires online payment capability for two flows:

1. **Shop purchases** — customers buy available artwork directly (`POST /artworks/:id/checkout`)
2. **Commission deposits** — customers pay a deposit after Sandra accepts a commission request (`POST /commissions/:id/payment`)

Sandra does not yet have a live merchant account. The integration must be designed so that a logging stub can be replaced with a real provider adapter without changing business logic.

---

## Decision drivers

- Sandra is a small Canadian independent artist — provider must support Canadian merchants
- Credit card processing fees should be passed through to the buyer (Fee Saver / fee pass-through)
- PIPEDA compliance — customer payment data must remain in Canada or with a compliant provider
- Adapter pattern required — real Helcim integration deferred until Sandra's merchant account is live
- MVP scope: stub in Sprint 3; HelcimPay.js integration in Sprint 4

---

## Options considered

### Option A: Helcim ✅ Selected

A Canadian payment processor headquartered in Calgary, AB.

**Pros**
- Canadian company — PIPEDA-compliant by default; data stays in Canada
- Native Fee Saver support — card processing fees passed through to buyer
- HelcimPay.js — hosted payment modal, no PCI-DSS scope on our backend
- REST API with webhook support
- Calgary-based — aligns with Sandra's local business context
- No extra API fees

**Cons**
- Smaller developer ecosystem than Stripe
- Requires live merchant account before sandbox testing

### Option B: Stripe

**Pros:** Excellent DX, widely used  
**Cons:** US-headquartered; fee pass-through requires Stripe Connect (complex); higher cost for Canadian merchants

### Option C: Square

**Pros:** Good API; supports Canadian merchants  
**Cons:** No native fee pass-through support

---

## Decision

**Chosen: Option A — Helcim with HelcimPay.js**

---

## Helcim API Research (Sprint 4, Jul 2026)

### Integration approach: HelcimPay.js

HelcimPay.js is the recommended approach for web integrations. It embeds a hosted payment modal and keeps our backend out of PCI-DSS scope.

**Flow:**
1. Customer clicks "Pay Online" on artwork detail page
2. Frontend sends amount + artworkId to backend
3. Backend calls `POST https://api.helcim.com/v2/helcim-pay/initialize`
4. Backend receives `checkoutToken` + `secretToken`
5. Backend returns `checkoutToken` to frontend
6. Frontend renders HelcimPay.js modal using `checkoutToken`
7. Customer completes payment in modal
8. Helcim calls our webhook or redirects to return URL
9. Backend validates transaction using `secretToken`

**Initialize endpoint:**
```
POST https://api.helcim.com/v2/helcim-pay/initialize
Headers:
  api-token: <HELCIM_API_TOKEN>
  Content-Type: application/json

Body:
{
  "paymentType": "purchase",
  "amount": 150.00,
  "currency": "CAD",
  "paymentMethod": "cc",
  "feeSaver": true
}

Response:
{
  "checkoutToken": "<token>",
  "secretToken": "<secret>"
}
```

**Fee Saver:** Set `feeSaver: true` — Helcim displays and charges the processing fee to the buyer. Sandra receives the full listed price.

### What Sandra needs to provide

1. **Helcim merchant account** — Sign up at helcim.com (free, no monthly fees)
2. **API Access Configuration** — In Helcim dashboard → Developers → API Access → Create Configuration
   - Check "Checkout Integration" checkbox
   - Enter production frontend URL as allowed domain
   - Set permissions: HelcimPay.js checkout
3. **API token** — Generated from the Access Configuration above
4. **Production frontend URL** — Required for CORS whitelist in Helcim dashboard

---

## Fee Pass-Through Policy

- Sandra receives the full listed price for every transaction
- The buyer pays the listed price plus the applicable processing fee at checkout
- Helcim calculates and displays the surcharge on the hosted payment modal (`feeSaver: true`)
- This policy applies to both shop purchases and commission deposits
- Fee disclosure handled by Helcim's hosted modal — no additional frontend work required

---

## Adapter Pattern

```
ArtworkController / CommissionController
        │
        ▼
  PaymentPort (interface)
        │
        ├── LoggingPaymentAdapter   ← active now (stub, logs only)
        └── HelcimPaymentAdapter    ← Sprint 4 (HelcimPay.js initialize call)
```

`PaymentPort` defines:
```java
CheckoutResult initiateCheckout(PaymentRequest request);
```

Switching from stub to real implementation requires only a Spring bean swap — no changes to controllers or services.

---

## Environment Variables

| Variable | Key Vault Secret | Notes |
|---|---|---|
| `HELCIM_API_TOKEN` | `helcim-api-token` | From Sandra's Helcim API Access Configuration |
| `HELCIM_BASE_URL` | — | `https://api.helcim.com/v2` |
| `PAYMENT_MODE` | — | `logging` (stub), `stripe`, or `helcim` (live) |
| `STRIPE_SECRET_KEY` | `stripe-secret-key` | Required only when `PAYMENT_MODE=stripe` |

---

## Consequences

**Positive**
- Sandra absorbs zero processing fees — Fee Saver handled by Helcim
- PIPEDA-compliant by default
- Adapter pattern isolates payment logic — safe to develop without live merchant account
- HelcimPay.js keeps backend out of PCI-DSS scope

**Negative / Risks**
- Helcim merchant account must be obtained before live payments can be tested
- Sandra needs to whitelist the production frontend URL in Helcim dashboard
- No sandbox environment until merchant account is active

---

## Implementation Notes

- **Interface:** `PaymentPort.java` in `apps/artwork-service/.../payment/`
- **Stub:** `LoggingPaymentAdapter.java` — logs intent, returns mock success
- **Live:** `HelcimPaymentAdapter.java` — calls `POST /helcim-pay/initialize`, returns `checkoutToken`
- **Endpoints (Sprint 4):**
  - `POST /api/v1/artworks/:id/checkout` — shop purchase
  - `POST /api/v1/commissions/:id/payment` — commission deposit

---

## Links

- `docs/api/mvp-api-contract.md` — Payment endpoints
- `adr-auth.md` — ADR-001 for reference format
- [Helcim API Docs](https://devdocs.helcim.com)
- [HelcimPay.js Overview](https://devdocs.helcim.com/docs/overview-of-helcimpayjs)
- PROJ-236 — Payment ADR story
- PROJ-261 — Helcim checkout implementation

---

*ADR-002 · Last updated: 2026-07-19 · Author: Shiyun Li*

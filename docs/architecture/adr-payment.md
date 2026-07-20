# ADR-002: Payment Integration Approach

**Project:** Capstone Project - Sandra's Art (PROJ-3)  
**Status:** Accepted  
**Deciders:** Owen Price, Shiyun Li  
**Date:** 2026-07-08  
**PROJ:** PROJ-236

---

## Context

Sandra's Art requires online payment capability for two flows:

1. **Shop purchases** — customers buy available artwork directly (`POST /artworks/:id/checkout`)
2. **Commission deposits** — customers pay a deposit after Sandra accepts a commission request (`POST /commissions/:id/payment`)

A payment provider must be selected and integrated into the Spring Boot microservices backend. The integration must comply with Canadian privacy law (PIPEDA), support fee pass-through to buyers, and be achievable within the remaining sprint capacity.

Sandra does not yet have a live merchant account. The integration must be designed so that a logging stub can be replaced with a real provider adapter without changing business logic.

---

## Decision drivers

- Sandra is a small Canadian independent artist — provider must support Canadian merchants
- Credit card processing fees should be passed through to the buyer, not absorbed by Sandra
- PIPEDA compliance — customer payment data must remain in Canada or with a compliant provider
- Adapter pattern required — real Helcim integration deferred until Sandra's merchant account is live
- MVP scope: stub only; no live transactions in Sprint 3

---

## Options considered

### Option A: Helcim

A Canadian payment processor headquartered in Calgary, AB. Supports card-present and card-not-present transactions, hosted payment pages, and a REST API. Natively supports interchange-plus pricing with fee pass-through to the buyer.

**Pros**
- Canadian company — PIPEDA-compliant by default; data stays in Canada
- Native fee pass-through support — Sandra keeps the full sale price
- Competitive interchange-plus pricing for small merchants
- REST API with webhook support — integrates cleanly with Spring Boot
- Calgary-based — aligns with Sandra's local business context

**Cons**
- Smaller developer ecosystem than Stripe
- API documentation less mature than Stripe or Square
- Requires a live merchant account before integration can be tested end-to-end

### Option B: Stripe

A globally dominant payment processor with extensive API documentation, SDKs, and developer tooling.

**Pros**
- Excellent developer experience and documentation
- Widely used — team familiarity likely
- Strong webhook and event model

**Cons**
- US-headquartered — PIPEDA compliance requires additional configuration
- Fee pass-through requires Stripe Connect, which adds significant complexity
- Higher effective cost for small Canadian merchants compared to Helcim interchange-plus

### Option C: Square

A payment processor with strong in-person and e-commerce support.

**Pros**
- Good API and sandbox environment
- Supports Canadian merchants

**Cons**
- Fee pass-through not natively supported — Sandra would absorb processing costs
- Less suited to a pure API integration without a Square-hosted checkout page

---

## Decision

**Chosen: Option A — Helcim**

Helcim is selected as the payment provider for Sandra's Art.

The primary factors are PIPEDA compliance (Canadian data residency), native fee pass-through support (Sandra keeps the full sale price), and alignment with Sandra's local Calgary business context. Stripe's fee pass-through via Stripe Connect adds unnecessary complexity for a single-merchant MVP. Square does not support fee pass-through natively.

The integration will follow an adapter pattern: a `PaymentPort` interface defines the contract, a `LoggingPaymentAdapter` serves as the stub until Sandra's Helcim merchant account is live, and a future `HelcimPaymentAdapter` will replace it without changing any controller or service logic.

Further research is required before full implementation: Helcim API integration approach, merchant account setup requirements, and what information Sandra needs to provide.

---

## Fee pass-through policy

Credit card processing fees are passed through to the buyer.

- Sandra receives the full listed price for every transaction
- The buyer pays the listed price plus the applicable processing fee at checkout
- Helcim calculates and displays the surcharge on the hosted payment page
- This policy applies to both shop purchases and commission deposits
- Fee pass-through must be disclosed to the buyer before payment confirmation (Helcim handles this on the hosted page)

---

## Adapter pattern

```
CommissionController / ArtworkController
        │
        ▼
  PaymentPort (interface)
        │
        ├── LoggingPaymentAdapter   ← active now (stub, logs only)
        └── HelcimPaymentAdapter    ← future (real Helcim API calls)
```

`PaymentPort` defines a single method:
```java
CheckoutResult initiateCheckout(PaymentRequest request);
```

Switching from stub to real implementation requires only a Spring bean swap — no changes to controllers or services.

---

## Consequences

**Positive**
- Sandra absorbs zero processing fees — fee pass-through handled by Helcim
- PIPEDA-compliant by default — no additional data residency configuration needed
- Adapter pattern isolates payment logic — safe to develop and test without a live merchant account
- Clean integration path: stub now, real adapter when merchant account is ready

**Negative / risks**
- Helcim merchant account must be obtained before live payments can be tested
- Helcim API requires further research — integration approach and merchant requirements TBD
- No sandbox environment available until merchant account is active

---

## Implementation notes

- **Interface:** `PaymentPort.java` in `apps/artwork-service` (and/or `commission-service` for deposits)
- **Stub:** `LoggingPaymentAdapter.java` — logs payment intent, returns a mock success response
- **Future:** `HelcimPaymentAdapter.java` — calls Helcim REST API, handles hosted checkout redirect
- **Environment variables** (documented in `.env.example`):
  - `HELCIM_API_TOKEN` — Helcim API key (never commit to git)
  - `HELCIM_TERMINAL_ID` — Helcim terminal identifier
  - `HELCIM_BASE_URL` — Helcim API base URL
- **Endpoints (planned Sprint 4):**
  - `POST /api/v1/artworks/:id/checkout` — shop purchase (PROJ-325)
  - `POST /api/v1/commissions/:id/payment` — commission deposit (PROJ-328)

---

## Links

- `docs/api/mvp-api-contract.md` — Payment endpoints (planned S4)
- [`docs/client/payments-overview.md`](../client/payments-overview.md) — Erin/Sandra summary
- `adr-auth.md` — ADR-001 for reference format
- PROJ-236 — Jira story
- PROJ-237 — Write payment integration ADR
- PROJ-238 — Implement PaymentPort and LoggingPaymentAdapter stub

---

*ADR-002 · Last updated: 2026-07-14 · Author: Shiyun Li*

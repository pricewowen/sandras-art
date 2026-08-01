# Local Stripe Checkout Checklist

Short path to exercise shop Purchase → Stripe Checkout → success/cancel pages.

Assumes you already followed [local-setup.md](./local-setup.md) (Postgres, common-security install, gateway, services).

---

## 1 — Env

In the repo root `.env` (copied from `.env.example`):

```bash
# Leave unset for stub (no charge). Set a Stripe test secret to enable Checkout:
STRIPE_SECRET_KEY=sk_test_...
# Required for webhook signature verify + shop order create after pay:
# STRIPE_WEBHOOK_SECRET=whsec_...
# INTERNAL_SERVICE_SECRET=local-dev-shared-secret
# Optional overrides (defaults already point at local frontend):
# STRIPE_SUCCESS_URL=http://localhost:3000/checkout/success
# STRIPE_CANCEL_URL=http://localhost:3000/checkout/cancel
```

In `apps/frontend/.env.local`:

```bash
NEXT_PUBLIC_API_URL=/api/v1
INTERNAL_API_URL=http://localhost:8082/api/v1
```

Restart **artwork-service** and **order-service** after changing Stripe / internal secrets (adapters and shared secret are read at startup).

Also run **order-service** (port 8084) so the webhook can create a `ShopOrder` via `POST /orders/internal`.
---

## 2 — Services to run

| Process | Port (typical) |
|---|---|
| Postgres (`docker compose up -d postgres`) | 5433 (host) |
| artwork-service | 8080 |
| commission-service | 8081 |
| api-gateway | 8082 |
| auth-service | 8083 |
| order-service | 8084 |
| frontend (`npm run dev` in `apps/frontend`) | 3000 |

Order-service is required for shop order creation after Stripe webhooks (Checkout redirect alone does not prove the order row exists).
---
## 3 — Happy path

1. Open a **shop** piece that is available and has **price > 0** (e.g. `/shop/<id>`).
2. Click **Purchase** (sidebar or sticky bar).
3. Expect redirect to Stripe hosted Checkout (`checkout.stripe.com`).
4. Pay with a [Stripe test card](https://docs.stripe.com/testing) (e.g. `4242 4242 4242 4242`).
5. Land on `/checkout/success?id=<artworkId>` — copy is informational; it is **not** proof the order is finalized.
6. Cancel from Stripe Checkout → `/checkout/cancel?id=<artworkId>`.

---

## 4 — Stub path (no key)

1. Clear `STRIPE_SECRET_KEY` (or leave blank) and restart artwork-service.
2. Click **Purchase** — stay on the piece; see a short notice that checkout is not configured (no redirect).

---

## 5 — Quick checks if Purchase fails

- Frontend BFF: `NEXT_PUBLIC_API_URL=/api/v1` and `INTERNAL_API_URL` pointing at `:8082/api/v1`
- Piece is shop + available + price &gt; 0
- artwork-service logs show `[STRIPE]` or `[PAYMENT STUB]`
- Checkout is public; email is optional from the session cookie if logged in

---

---

## 6 — Commission offer checkout (Accept flow)

Admin sends an offer on a commission request → customer gets an email with a payment link → customer pays the **full offer** via Stripe (or sees a stub notice locally).

### Happy path

1. Admin sends an offer: `POST /commissions/{id}/offer` with `amount`, `message`, `adminFirstName`, `adminLastName`.
2. Status changes to **Awaiting Payment**, `offerAmount` and `offerSentAt` are set.
3. Customer receives an email (via `GmailNotificationAdapter`) with a link: `{FRONTEND_BASE_URL}/request/access/{accessToken}?checkout=1`.
4. Customer opens the link, sees the offer amount and a **"Pay and accept"** button.
5. Clicking it opens a confirm dialog, then calls the checkout endpoint.
6. With `STRIPE_SECRET_KEY` set: redirects to Stripe hosted Checkout, same pattern as shop purchases.
7. Without `STRIPE_SECRET_KEY` (stub path): shows **"Online checkout is not configured"** on the page. commission-service logs:

## Related

- [adr-payment.md](../architecture/adr-payment.md)
- [env-local.md](./env-local.md) — payment vars

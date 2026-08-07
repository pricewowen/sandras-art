# Local Stripe Checkout Checklist

Short path to exercise shop Purchase → Stripe Checkout → webhook → order/email (and commission pay).

Assumes you already followed [local-setup.md](./local-setup.md) (Postgres, common-security install, gateway, services).

**Important:** Landing on `/checkout/success` only means Stripe charged the card.  
`ShopOrder` rows and confirmation emails are created by the **`checkout.session.completed` webhook**, not by the success page. Without `stripe listen` (local) or a Dashboard endpoint (Azure), you get “paid, no order, no email.”

Browser console noise like `ERR_BLOCKED_BY_CLIENT` on `r.stripe.com` is almost always an **ad blocker** on Stripe’s hosted Checkout. It does not create or block orders. Disable extensions only if Checkout itself fails to charge.

---

## 1 — Env

In the repo root `.env` (copied from `.env.example`):

```bash
# Leave unset for stub (no charge). Set a Stripe test secret to enable Checkout:
STRIPE_SECRET_KEY=sk_test_...
# Required for webhook signature verify + shop order create after pay.
# Use the whsec_... printed by `stripe listen` (section 3), not a random string:
STRIPE_WEBHOOK_SECRET=whsec_...
# Shared with order-service so artwork can POST /orders/internal after pay:
INTERNAL_SERVICE_SECRET=local-dev-shared-secret
# Artwork → order hop (direct service, not gateway):
ORDER_SERVICE_URL=http://localhost:8084
# Optional overrides (defaults already point at local frontend):
# STRIPE_SUCCESS_URL=http://localhost:3000/checkout/success
# STRIPE_CANCEL_URL=http://localhost:3000/checkout/cancel
# Order confirmation email (default true). Set false to stub SMTP locally:
# EMAIL_ENABLED=true
```

In `apps/frontend/.env.local`:

```bash
NEXT_PUBLIC_API_URL=/api/v1
INTERNAL_API_URL=http://localhost:8082/api/v1
```

Restart **artwork-service**, **commission-service**, and **order-service** after changing Stripe / internal secrets (adapters and shared secret are read at startup).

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

## 3 — Forward webhooks (`stripe listen`) — required for local orders

Install the [Stripe CLI](https://stripe.com/docs/stripe-cli) and log in once (`stripe login`).

From the **repo root**, either:

```powershell
.\scripts\stripe-listen.ps1
```

or:

```bash
stripe listen --events checkout.session.completed --forward-to localhost:8082/api/v1/payments/webhook,localhost:8082/api/v1/commissions/payments/webhook
```

1. Copy the printed signing secret (`whsec_...`).
2. Set `STRIPE_WEBHOOK_SECRET=whsec_...` in the **repo-root** `.env` (same value for artwork-service and commission-service).
3. **Restart** artwork-service and commission-service so they pick up the secret.
4. **Keep the listener running** while you pay with a test card.

A Dashboard webhook pointed at `localhost` will not work from Stripe’s servers. Local finalize always needs the CLI forwarder (or a tunnel).

Mismatch tip: a Dashboard endpoint `whsec_...` is **not** the same as a CLI listen `whsec_...`. Use the secret from the listener you actually run.

If `stripe listen` fails with **401 / Expired API Key**, either:

- Run `.\scripts\stripe-listen.ps1` (loads `STRIPE_SECRET_KEY` from `.env` into `STRIPE_API_KEY`), or
- Run `stripe login` again (the CLI device key is separate from `STRIPE_SECRET_KEY` in `.env`).

Checkout can still open with a valid `.env` secret while listen is dead — that produces exactly “paid, no order.”

---

## 4 — Happy path (shop)

1. Open a **shop** piece that is available and has **price > 0** (e.g. `/shop/<id>`).
2. Click **Purchase** (sidebar or sticky bar).
3. Expect redirect to Stripe hosted Checkout (`checkout.stripe.com`).
4. Pay with a [Stripe test card](https://docs.stripe.com/testing) (e.g. `4242 4242 4242 4242`).
5. Land on `/checkout/success?id=<artworkId>` — copy is informational; it is **not** proof the order is finalized.
6. Confirm in the Stripe CLI window a **200** for `checkout.session.completed`.
7. Confirm artwork logs `[STRIPE WEBHOOK]` then `[ORDER CLIENT]`, and an admin order appears.
8. Cancel from Stripe Checkout → `/checkout/cancel?id=<artworkId>` (no webhook finalize).

---

## 5 — Stub path (no key)

1. Clear `STRIPE_SECRET_KEY` (or leave blank) and restart artwork-service.
2. Click **Purchase** — stay on the piece; see a short notice that checkout is not configured (no redirect).

---

## 6 — Quick checks if Purchase fails or “paid but no order”

**Checkout / redirect**

- Frontend BFF: `NEXT_PUBLIC_API_URL=/api/v1` and `INTERNAL_API_URL` pointing at `:8082/api/v1`
- Piece is shop + available + price &gt; 0
- artwork-service logs show `[STRIPE]` or `[PAYMENT STUB]`
- Checkout is public; email is optional from the session cookie if logged in

**Paid in Stripe / success page, but no admin order / no email**

- Is `stripe listen` (or `.\scripts\stripe-listen.ps1`) running?
- Does `STRIPE_WEBHOOK_SECRET` match the **current** listen `whsec_...`? Restart artwork after changing it.
- Is **order-service** up on `:8084` with the same `INTERNAL_SERVICE_SECRET`?
- Artwork logs: look for `[STRIPE WEBHOOK]` and `[ORDER CLIENT]`. Signature fail → wrong secret; connection refused → order-service down.
- Order exists but no inbox mail: check `EMAIL_ENABLED` and `[EMAIL]` / `[EMAIL STUB]` in order-service logs.
- `stripe listen --print-secret` fails with expired key → use `.\scripts\stripe-listen.ps1` (reads `.env`) or `stripe login`.

If artwork starts with Stripe key set but webhook secret blank, expect an **ERROR** log at startup warning that paid checkouts will not create orders.

---

## 7 — Commission offer checkout (Accept flow)

Admin sends an offer on a commission request → customer gets an email with a payment link → customer pays the **full offer** via Stripe (or sees a stub notice locally).

### Happy path

1. Admin sends an offer: `POST /commissions/{id}/offer` with `amount`, `message`, `adminFirstName`, `adminLastName`.
2. Status changes to **Awaiting Payment**, `offerAmount` and `offerSentAt` are set.
3. Customer receives an email (via `GmailNotificationAdapter`) with a link: `{FRONTEND_BASE_URL}/request/access/{accessToken}?checkout=1`.
4. Customer opens the link, sees the offer amount and a **"Pay and accept"** button.
5. Clicking it opens a confirm dialog, then calls the checkout endpoint.
6. With `STRIPE_SECRET_KEY` set: redirects to Stripe hosted Checkout, same pattern as shop purchases. Keep `stripe listen` running so `POST /api/v1/commissions/payments/webhook` marks the request paid.
7. Without `STRIPE_SECRET_KEY` (stub path): shows **"Online checkout is not configured"** on the page.

## Related

- [adr-payment.md](../architecture/adr-payment.md)
- [env-local.md](./env-local.md) — payment vars
- [deploy-handoff.md](./deploy-handoff.md) §6 — Azure webhook URLs and “paid but no order”

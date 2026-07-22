# Local Stripe Checkout Checklist

Short path to exercise shop Purchase → Stripe Checkout → success/cancel pages.

Assumes you already followed [local-dev-setup.md](./local-dev-setup.md) (Postgres, common-security install, gateway, services).

---

## 1 — Env

In the repo root `.env` (copied from `.env.example`):

```bash
# Leave unset for stub (no charge). Set a Stripe test secret to enable Checkout:
STRIPE_SECRET_KEY=sk_test_...
# Optional overrides (defaults already point at local frontend):
# STRIPE_SUCCESS_URL=http://localhost:3000/checkout/success
# STRIPE_CANCEL_URL=http://localhost:3000/checkout/cancel
```

In `apps/frontend/.env.local`:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8082/api/v1
```

Restart **artwork-service** after changing `STRIPE_SECRET_KEY` (adapters are chosen at startup).

---

## 2 — Services to run

| Process | Port (typical) |
|---|---|
| Postgres (`docker compose up -d postgres`) | 5432 |
| auth-service | 8081 |
| artwork-service | 8083 |
| api-gateway | 8082 |
| frontend (`npm run dev` in `apps/frontend`) | 3000 |

Order-service is not required for Checkout redirect alone (sold/order creation still needs webhooks later).

---

## 3 — Happy path

1. Open a **shop** piece that is available and has **price > 0** (e.g. `/shop/<id>`).
2. Click **Purchase** (sidebar or sticky bar).
3. Expect redirect to Stripe hosted Checkout (`checkout.stripe.com`).
4. Pay with a [Stripe test card](https://docs.stripe.com/testing) (e.g. `4242 4242 4242 4242`).
5. Land on `/checkout/success?reference=<artworkId>` — copy is informational; it is **not** proof the order is finalized.
6. Cancel from Stripe Checkout → `/checkout/cancel?reference=<artworkId>`.

---

## 4 — Stub path (no key)

1. Clear `STRIPE_SECRET_KEY` (or leave blank) and restart artwork-service.
2. Click **Purchase** — stay on the piece; see a short notice that checkout is not configured (no redirect).

---

## 5 — Quick checks if Purchase fails

- Gateway `NEXT_PUBLIC_API_URL` points at `:8082/api/v1`
- Piece is shop + available + price &gt; 0
- artwork-service logs show `[STRIPE]` or `[PAYMENT STUB]`
- CORS / auth: checkout is public; email is optional from JWT if logged in

---

## Related

- [adr-payment.md](../architecture/adr-payment.md)
- [dev-env-vars.md](./dev-env-vars.md) — payment vars

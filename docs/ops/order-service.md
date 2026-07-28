# Order service

**Path:** `apps/order-service`  
**Port (local):** 8084  
**Database:** `order_db`

Persists shop orders created after Stripe Checkout. Artwork-service calls **`POST /api/v1/orders/internal`** on the **direct** order App Service hostname (not the gateway) with `X-Internal-Secret`.

## Docs

| Topic | Doc |
|---|---|
| Env vars (prod) | [env-production.md](env-production.md) |
| Env keys (docs-only example) | [`apps/order-service/.env.example`](../../apps/order-service/.env.example) |
| Local setup | [local-setup.md](local-setup.md) |
| Stripe / webhook → order | [deploy-handoff.md](deploy-handoff.md), [stripe-local.md](stripe-local.md) |
| API (gateway routes) | [../api/contract.md](../api/contract.md) |

## Notes

- Shares `JWT_SECRET` and `INTERNAL_SERVICE_SECRET` with other Spring services
- Gmail SMTP for order confirmation / status emails when `EMAIL_ENABLED=true`
- Flyway migrations live under `apps/order-service/src/main/resources/db/migration/`

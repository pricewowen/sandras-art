# Cleanup + bug pass — P2 follow-ups

Updated after the **Prod Prep + 2C** pass. Items below are still deferred. Done items from prior passes are summarized so this file stays the single backlog.

## Done in Prod Prep + 2C

- Agent playbooks moved to `agents/` (`cleanup-comment-pass`, `cleanup-dead-code-pass`, this followups file).
- Prod vs local docs; payment stubs require `APP_PAYMENTS_ALLOW_STUB=true` (no silent Stripe stub).
- Dual auth → middleware-only route gate; softFetch is fetch-only (no XHR); images stay on direct Blob URLs (**no CDN**).
- Artwork soft-null vs 404; desk list error UI; webhook **order then sold**.
- Shared `adminClaim` helper; NOT_FOUND / cancelled detail loaders; shop phone complete-when-set; sticky `busy` removed; `/reply` docs scrubbed.
- `libs/common-payment` Stripe session helper; order-service + gateway smoke tests; Knip script/CI when landed.

## Done earlier

- Post-audit + consistency passes (404 helpers, encodeURIComponent, phone masks, artwork max 5, etc.).

## Still deferred

- **Full `commission_requests` schema rewrite** in `mvp-api-contract.md` (and note on frozen `mvp-database-schema-v0.1.md`).
- **Unify Forbidden-message wording** across Java services.
- **PersonNames ↔ FE `name.ts` merge** — intentionally dual; keep in sync by hand.
- **JWKS**; real contact address; AI RestTemplate 60s read; CSS/Tailwind orphan audit.
- **Postman** example bodies still lag some current DTOs (`fulfillmentMethod`, shape fields, etc.).

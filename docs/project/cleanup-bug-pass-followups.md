# Cleanup + bug pass — P2 follow-ups

Updated after the **Post-Audit Fix Pass** (chunks pa1–pa4). Items below are still deferred. Done items from prior passes are summarized so this file stays the single backlog.

## Done in Post-Audit Fix Pass

- Admin 404 detection via shared `isNotFoundError` (short + long messages); soft-fail list loaders throw so desk/account show retry copy.
- User-facing artwork mutation copy restored; admin detail getters use desk voice.
- Remaining mutation 401s through `handleUnauthorizedError`; artwork mutations `throwIfAuthFailed` first; checkout 401 → `Unauthorized` when Bearer present.
- `encodeURIComponent` on admin users/customers + AI commission paths; customer phone complete-when-set; admin detail phone formatting.
- CDN/`/reply`/JWT-gateway/role docs aligned; local `.env` zombies removed; empty `src/lib/hooks` deleted; studio contact email/phone hardcoded (not env).

## Done earlier (Consistency Fix Pass)

- Artwork gallery **server-side max 5 images**; Unauthorized/408 helpers; `ApiArtwork` / `UiArtwork`; PersonNames; `/my` roles; admin encode + phone mask; docs/env scrub from that pass.

## Still deferred (intentionally out of post-audit pass)

- **DRY dual `StripePaymentAdapter`s** (artwork + commission) — park; do not extract in a cleanup pass.
- **Order-service / gateway test suites** — still thin or missing; not added here.
- **Full `commission_requests` schema rewrite** in `mvp-api-contract.md` (and note on frozen `mvp-database-schema-v0.1.md`).
- **Merge BrowseFilters + AdminDeskFilters** into one filter UI.
- **Split `api.ts` by domain** — large FE refactor.
- **Unify Forbidden-message wording** across Java services.
- **Knip-in-CI**; JWKS; real contact address; AI RestTemplate 60s read left as-is; CSS/Tailwind orphan audit; broader shared-lib extraction beyond `PersonNames`.
- **Postman** example bodies still lag some current DTOs (`fulfillmentMethod`, shape fields, etc.) even after removing dead `/reply`.

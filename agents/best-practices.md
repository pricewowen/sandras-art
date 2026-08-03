# Best practices for AI agents

Rules for working safely and usefully in this repo.

## Scope and diffs

- **Minimize scope** — one Jira story or one logical fix per change set.
- **Match existing style** — naming, packages, Tailwind patterns, `ApiResponse` wrappers.
- **Do not rewrite** working UI components when wiring APIs; add mappers/helpers instead.
- **Do not add** tests, comments, or docs the user did not ask for unless they fix a real bug.
- **Do not commit** unless the user explicitly asks.

## Before editing

1. Read the file you will change and its callers.
2. Check [implementation-status.md](implementation-status.md) — do not assume features exist.
3. Check [`docs/api/contract.md`](../docs/api/contract.md) for field names and routes.
4. For UI, check [`apps/frontend/docs/design/ui-ux-practices.md`](../apps/frontend/docs/design/ui-ux-practices.md).

## Backend rules

- REST paths live under `/api/v1` on each service (`server.servlet.context-path=/api/v1`).
- Browser traffic goes through **api-gateway** only.
- **CORS on api-gateway only** — do not add `CorsFilter` to microservices; duplicate headers break browser `fetch`.
- JWT: issued by `auth-service`, validated via `libs/common-security` on protected routes.
- Each service owns its **Flyway** migrations — never put DDL in `database/init/` (init creates DBs only).
- **Never edit an applied migration** (`V1__`, `V2__`, …). If schema or seed data must change, add the next versioned file (`V3__`, `V4__`, …) with `UPDATE`/`ALTER` as needed. Editing shipped migrations breaks Flyway checksums on existing databases.
- **Never delete a committed migration file** — even if a later version supersedes it. Flyway history on teammate machines may still reference it.
- Database-per-service: `artwork_db`, `commission_db`, `auth_db`, `order_db` — do not share tables across services.

## Frontend rules

- All API calls use `src/lib/api/` (extend the barrel; do not scatter `fetch` URLs).
- Base URL: browser `/api/v1` BFF (`NEXT_PUBLIC_API_URL`); server `INTERNAL_API_URL` → gateway `:8082`.
- JWT is HttpOnly; do not attach Bearer from `document.cookie`.
- Mock types (`types/artwork.ts`) ≠ API DTOs (`types/index.ts`) — use a mapper layer.
- Shop and portfolio use the same artwork service with different `listing` query params — not a shared catalog filter.
- Admin routes `/admin/*` — login, artwork CMS (add/edit/delete), commissions list + detail, orders, users, Studio settings, and Admin AI helpers are wired.
- Images: local `public/` for mock; production uses Azure Blob URLs (`next.config.js` `remotePatterns`).

### Frontend typography & CSS

- Font sizes, spacing, and radii in **`px` only** (no `rem`/`em` for `font-size`). `globals.css` and Tailwind `spacing` / `fontSize` use **px**.
- Every font-size is a **whole even px** (÷2): `12px` OK; `13px` and `12.5px` not.
- **Max two font faces:** Lora (display) + Source Sans 3 (UI). Never add another `next/font` import or third family. Prefer weights **400 / 600 / 700**.
- Prefer the shared 5 tokens **16 / 24 / 32 / 40 / 48**; extra sizes allowed only if even whole px.
- **Do not change `font-size` mid-line** inside one element; hierarchy is between elements only.
- Differentiate labels from body with weight, letter-spacing, or uppercase — not a nested size change.
- **`clamp()` OK for layout, not for `font-size`.**
- **Warm tokens + light/dark pairs** — not white/black-only. Colors only via `var(--token)`; add pairs in `globals.css` before use. No raw hex in components.
- **Brand text color** only for buttons and section eyebrows/subtitles (`.subheading`) — not body, nav, meta, prices, or badges.
- **No `color-mix`.** No muted text via opacity on the main text color. Disabled = explicit disabled tokens.
- Spacing on **2 / 4 / 8**; shared radius and card chrome. Touch targets ~**44×44px**; visible focus; `prefers-reduced-motion`; `button` vs `Link`; no nested interactive elements.
## Git and Jira

- Branch: `feature/PROJ-###-short-description` from `develop` or role branch.
- Commit: `PROJ-### Brief description` (present tense, short).
- No force-push to `main`/`develop` without explicit user request.
- Reference a PROJ key when the user provides one; do not guess ticket numbers.

## Secrets and config

- Root `.env` — Docker + Spring Boot (gitignored).
- `apps/frontend/.env.local` — at least `NEXT_PUBLIC_API_URL=/api/v1` and `INTERNAL_API_URL=http://localhost:8082/api/v1` (gitignored). See `apps/frontend/.env.example` for Instagram hop vars.
- Browser API modules live under `src/lib/api/` (barrel), not a single `api.ts`.
- `JWT_SECRET` must match across auth-service and validating services.
- Never paste real Azure keys or passwords into committed files.

## Communication

- Be concise; explain *why* when changing architecture.
- Flag blockers (missing endpoint, schema mismatch) instead of silently mocking.
- If client scope is unclear, say "confirm with Owen/Erin" — do not expand MVP alone.

## What not to do

| Avoid | Why |
|-------|-----|
| LangSmith / unrelated tooling docs | Not part of this project |
| Monolith merge of services | Microservices are intentional |
| `git commit --amend` on pushed commits | Team rule |
| Editing `.idea/` for shared workflow | Use committed `.run/` + README |
| Editing or deleting existing Flyway `V*.sql` files | Breaks checksums / history — add `V{n+1}__*.sql` instead; never remove old files |

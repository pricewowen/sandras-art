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
3. Check [`docs/api/mvp-api-contract.md`](../docs/api/mvp-api-contract.md) for field names and routes.
4. For UI, check [`apps/frontend/docs/design/ui-ux-practices.md`](../apps/frontend/docs/design/ui-ux-practices.md).

## Backend rules

- REST paths live under `/api/v1` on each service (`server.servlet.context-path=/api/v1`).
- Browser traffic goes through **api-gateway** only.
- JWT: issued by `auth-service`, validated via `libs/common-security` on protected routes.
- Each service owns its **Flyway** migrations — never put DDL in `database/init/` (init creates DBs only).
- Database-per-service: `artwork_db`, `commission_db`, `auth_db` — do not share tables across services.

## Frontend rules

- All API calls use `src/lib/api.ts` (extend it; do not scatter `fetch` URLs).
- Base URL from `NEXT_PUBLIC_API_URL` — default gateway `:8082`.
- Mock types (`types/artwork.ts`) ≠ API DTOs (`types/index.ts`) — use a mapper layer.
- Shop and portfolio share artwork data; filter in UI (available vs all).
- Admin routes `/admin/*` were removed during migration — build fresh when auth + APIs are ready.
- Images: local `public/` for mock; production uses Azure Blob URLs (`next.config.js` `remotePatterns`).

## Git and Jira

- Branch: `feature/PROJ-###-short-description` from `develop` or role branch.
- Commit: `PROJ-### Brief description` (present tense, short).
- No force-push to `main`/`develop` without explicit user request.
- Reference a PROJ key when the user provides one; do not guess ticket numbers.

## Secrets and config

- Root `.env` — Docker + Spring Boot (gitignored).
- `apps/frontend/.env.local` — `NEXT_PUBLIC_API_URL` only (gitignored).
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
| Python scripts in repo | One-off scripts belong in PM workspace `tools/` |

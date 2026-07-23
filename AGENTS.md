# Agent instructions — Sandra Armstrong

AI assistants: **start at [`agents/README.md`](agents/README.md)** for onboarding, read order, and links to human docs.

## Non-negotiables

- **Integration branch:** `develop` (not direct commits to `main`)
- **Public API:** browser and frontend use gateway only — `http://localhost:8082/api/v1` (`NEXT_PUBLIC_API_URL`)
- **Postgres:** start manually from repo root — `docker compose up -d postgres` (IntelliJ `.run/` configs do not start Docker)
- **Java 21** — not Java 25
- **Frontend:** catalog, commission form, sign-in/sign-up (`/sign-in`, `/sign-up`, shared admin + customer), and legal pages (`/privacy`, `/terms`) use the **real API** where applicable; sign-up requires a Terms + Privacy checkbox (`acceptedTerms`, client-only); admin artwork CMS, commission inbox (list + detail), listings/works (`/admin/listings`, `/admin/works`), orders, and users are wired — check [`agents/implementation-status.md`](agents/implementation-status.md) before assuming a feature works end-to-end
- **Secrets:** never commit `.env` files
- **Scope:** minimal diffs; do not commit unless the user asks
- **Flyway:** never edit or delete existing `V*.sql` migrations — add a new versioned file for any schema or seed change
- **CSS units:** prefer **`px`** for font sizes, spacing, and radii (not `rem`/`em`) — see [agents/onboarding.md](agents/onboarding.md#frontend-typography--css) and [agents/best-practices.md](agents/best-practices.md#frontend-typography--css)
- **Fonts:** maximum **two font faces** site-wide — **Lora** (display) + **Source Sans 3** (UI). Do not import or use a third family
- **Type scale:** at most **5** font sizes, each divisible by **8** (16 / 24 / 32 / 40 / 48). Keep colors to the shared tokens — do not invent near-duplicate greys

## Quick links

| Topic | Doc |
|-------|-----|
| Full agent guide | [`agents/README.md`](agents/README.md) |
| What's built vs missing | [`agents/implementation-status.md`](agents/implementation-status.md) |
| Local setup | [`README.md`](README.md) |
| API contract | [`docs/api/mvp-api-contract.md`](docs/api/mvp-api-contract.md) |
| Git & commits | [`docs/devops/branching-strategy.md`](docs/devops/branching-strategy.md) |

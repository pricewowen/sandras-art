# Agent instructions — Sandra's Art

AI assistants: **start at [`agents/README.md`](agents/README.md)** for onboarding, read order, and links to human docs.

## Non-negotiables

- **Integration branch:** `develop` (not direct commits to `main`)
- **Public API:** browser and frontend use gateway only — `http://localhost:8082/api/v1` (`NEXT_PUBLIC_API_URL`)
- **Postgres:** start manually from repo root — `docker compose up -d postgres` (IntelliJ `.run/` configs do not start Docker)
- **Java 21** — not Java 25
- **Frontend:** catalog, commission form, and sign-in (`/sign-in`, shared admin + customer) use the **real API**; admin CMS inbox/detail still partial — check [`agents/implementation-status.md`](agents/implementation-status.md) before assuming a feature works end-to-end
- **Secrets:** never commit `.env` files
- **Scope:** minimal diffs; do not commit unless the user asks
- **Flyway:** never edit or delete existing `V*.sql` migrations — add a new versioned file for any schema or seed change

## Quick links

| Topic | Doc |
|-------|-----|
| Full agent guide | [`agents/README.md`](agents/README.md) |
| What's built vs missing | [`agents/implementation-status.md`](agents/implementation-status.md) |
| Local setup | [`README.md`](README.md) |
| API contract | [`docs/api/mvp-api-contract.md`](docs/api/mvp-api-contract.md) |
| Git & commits | [`docs/devops/branching-strategy.md`](docs/devops/branching-strategy.md) |

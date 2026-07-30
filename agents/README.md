# AI agent guide — Sandra Armstrong

**Start here** if you are an AI assistant working in this repo.

Sandra Armstrong is a capstone e-commerce/portfolio site for the independent wood-mosaic artist (client liaison: **Erin Gates**). Five-person student team (JASON), course **PROJ-309-SDB**.

## Read order

| # | File | When to read |
|---|------|----------------|
| 1 | [onboarding.md](onboarding.md) | First session — goals, layout, pitfalls, **frontend typography** |
| 2 | [best-practices.md](best-practices.md) | Before writing or editing code (includes **px type scale**) |
| 3 | [architecture.md](architecture.md) | Backend, gateway, or API work |
| 4 | [implementation-status.md](implementation-status.md) | Before assuming a feature works end-to-end |
| 5 | [conventions.md](conventions.md) | Before commits or PRs |
| 6 | [local-development.md](local-development.md) | Before running or testing locally |

## Cleanup playbooks (agent process)

| File | When to use |
|------|-------------|
| [cleanup-comment-pass.md](cleanup-comment-pass.md) | Stale / missing in-code comments after a big push |
| [cleanup-dead-code-pass.md](cleanup-dead-code-pass.md) | Proven-unused cleanup (Knip + review) |
| [cleanup-bug-pass-followups.md](cleanup-bug-pass-followups.md) | Deferred backlog from cleanup/bug passes |

## Human docs (source of truth)

| Topic | Path |
|-------|------|
| Full doc index | [`docs/README.md`](../docs/README.md) |
| Local setup (team) | [`README.md`](../README.md) |
| API contract | [`docs/api/contract.md`](../docs/api/contract.md) |
| Milestones & sprints | [`docs/project/milestones.md`](../docs/project/milestones.md) |
| Branching & commits | [`docs/ops/branching.md`](../docs/ops/branching.md) |
| Ops (HttpOnly BFF) | [`docs/ops/httponly-bff.md`](../docs/ops/httponly-bff.md) |

Detailed Jira ticket specs and sprint guides live in the PM's workspace outside this repo — do not invent PROJ numbers; check Jira or ask Owen.

**Tooling entry point:** root [`AGENTS.md`](../AGENTS.md) (short) → this folder (full).

## Quick facts

- **Integration branch:** `develop` (not `main` for day-to-day work)
- **Public API base:** browser uses same-origin BFF `/api/v1` (`NEXT_PUBLIC_API_URL`); RSC and the BFF proxy use gateway via `INTERNAL_API_URL` (default `http://localhost:8082/api/v1`). Postman still hits the gateway on `:8082`.
- **Frontend:** catalog, commission, `/sign-in` / `/sign-up` (Terms checkbox), admin CMS, commissions, orders, Studio settings, and Admin AI are **API-wired**; Stripe charges for real when `STRIPE_SECRET_KEY` is set — see [implementation-status.md](implementation-status.md)
- **Postgres:** start manually — `docker compose up -d postgres` from repo root (not via IntelliJ); four logical DBs including `order_db`

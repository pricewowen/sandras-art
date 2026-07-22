# Branching Strategy — Sandra Armstrong

**Project:** Sandra Armstrong (PROJ-309-SDB)  
**Author:** Owen Price  
**PROJ:** PROJ-45  
**Last updated:** 2026-06-05

This document describes how the JASON team branches in the `sandras-art` monorepo.

---

## Branch overview

| Branch | Purpose | Default? |
|--------|---------|----------|
| **`main`** | Stable, demo-ready code. Protected. | Yes (GitHub default) |
| **`develop`** | Integration branch — all role branches merge here first | No |
| **`frontend`** | Next.js work (`apps/frontend`) | No |
| **`backend`** | Spring Boot API work (artwork, commission, auth services + api-gateway) | No |
| **`database`** | Schema, Flyway, ERD, database docs | No |
| **`devops-cloud`** | CI, Azure, repo/devops docs | No |
| **`dev-cloud`** | Shared cloud/dev environment experiments | No |

**Integration flow:**

```text
role branch (frontend | backend | database | devops-cloud | dev-cloud)
        ↓  PR + review
    develop
        ↓  PR + review (when sprint/stable)
      main
```

---

## Rules

1. **Do not commit directly to `main`.** Open a PR from `develop` (or a release branch) after review.
2. **Role branches are long-lived.** Each lead works on their lane, then opens PRs into `develop`.
3. **Sync before you push.** Pull latest `develop` into your role branch before opening a PR.
4. **One review required** before merge (team agreement — see [team-working-agreement.md](../project/team-working-agreement.md)).
5. **Owen** merges PRs to `develop` and `main` after approval (or delegate with handoff noted in Jira).

---

## Optional feature branches

For a single Jira story scoped to one area, you may branch from your **role branch** or from **`develop`**:

```text
feature/PROJ-###-short-description
```

Example:

```bash
git checkout database
git pull origin database
git checkout -b feature/PROJ-36-schema-v0-1
```

Open the PR into the **role branch** first if others on that lane need the change; otherwise PR directly to **`develop`**.

---

## Commit messages

```text
PROJ-### Brief description
```

Example: `PROJ-71 Per-service Flyway and commission_requests schema`

---

## Pull request checklist

- [ ] Jira key in PR title: `[PROJ-###] Summary`
- [ ] Branch is up to date with target (`develop` or role branch)
- [ ] CI passes (when workflows are enabled)
- [ ] At least one teammate review
- [ ] No secrets or `.env` files committed

---

## Role branch owners

| Branch | Primary owner(s) | Typical paths |
|--------|------------------|---------------|
| `frontend` | Owen (Anagha assistance) | `apps/frontend/`, `docs/design/` |
| `backend` | Shiyun (Owen / Anagha assistance) | `apps/*-service/`, `docs/api/`, `docs/architecture/` |
| `database` | Jasmeen | Per-service Flyway in `apps/*/src/main/resources/db/migration/`, `docs/database/`, `database/init/` |
| `devops-cloud` | Nikitha | `docs/devops/`, `.github/`, `infra/` |
| `dev-cloud` | Nikitha, Jasmeen | Docker, env, shared dev tooling |

Everyone may contribute across branches; owners coordinate merges for their lane.

---

## Related

- [repo-structure.md](repo-structure.md)
- [team-working-agreement.md](../project/team-working-agreement.md)
- Root [README.md](../../README.md) — Git workflow section

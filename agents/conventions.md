# Conventions

Git, code, and collaboration rules. Full detail: [`docs/devops/branching-strategy.md`](../docs/devops/branching-strategy.md).

## Git branches

| Branch | Use |
|--------|-----|
| `develop` | Integration — target most PRs here |
| `main` | Protected; demo-ready releases |
| `frontend`, `backend`, `database`, `devops-cloud`, `dev-cloud` | Long-lived role lanes |

```text
feature/PROJ-###-short-description
  → role branch or develop (PR + 1 review)
```

## Commits

```text
PROJ-### Brief description
```

Example: `PROJ-70 Update Postman collection for commission endpoints`

## Java (backend)

- **Java 21**, Spring Boot 3.5, Spring Cloud Gateway 2025.
- Package root: `com.sandrasart.<servicename>`.
- Layers: `controller` → `service` → `repository` → `entity` / `dto`.
- Responses: `ApiResponse<T>` wrapper (per service).
- Migrations: `src/main/resources/db/migration/V*.sql` only in owning service. **Never modify or delete a migration that has already been committed or applied** — add a new `V{n+1}__*.sql` instead.

## TypeScript (frontend)

- Next.js 16 App Router, TypeScript strict, Tailwind.
- Components under `src/components/` by feature (`home`, `portfolio`, `commission`, …).
- Client components: `'use client'` when using hooks/events.
- Prefer existing UI primitives in `src/components/ui/`.

## Design

- Brand: warm cream `#F8EDE1` / brown `#A58158` (see frontend design docs).
- Light/dark theme via design tokens; artwork photos stay full color.
- Mobile-first; 44px touch targets on primary actions.

## File ownership (soft)

| Area | Primary |
|------|---------|
| `apps/frontend` | Owen, Anagha |
| `apps/*-service`, `libs/` | Shiyun, Owen, Anagha |
| `database/`, Flyway | Jasmeen |
| `.github/`, `infra/`, gateway deploy | Nikitha |
| `docs/project/`, Jira | Owen |

Cross-area changes are fine in PRs — note reviewers from both sides.

## PR checklist (for agents helping with PR text)

- [ ] Builds locally (frontend `npm run build`; backend `mvnw install`)
- [ ] No secrets committed
- [ ] PROJ key in commit messages
- [ ] Scope matches ticket — no drive-by refactors
- [ ] README or `agents/` updated only if behavior changed

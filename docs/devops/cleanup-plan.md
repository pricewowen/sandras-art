# Repository cleanup plan (2026-06-18)

Audit-driven fixes only — no new product features. **Status: applied.**

Tracks what was wrong and what we changed. See root [README.md](../../README.md) for current local dev workflow.

## 1. Database init (`database/init/`)

| Issue | Fix |
|-------|-----|
| Three one-line SQL files from a Windows workaround | Merged into single `01-create-databases.sql` |
| Docs referenced deleted `01-create-databases.sh` | Updated `database/README.md`, `docs/database/database-scope.md`, `docs/devops/infrastructure-scope.md` |
| CRLF risk on Windows | Kept `database/init/.gitattributes` (`*.sql text eol=lf`) |

**Note:** Postgres Docker init runs each `.sql` via `psql -f` (autocommit). One file with three `CREATE DATABASE` statements is sufficient.

## 2. Environment & config

| Issue | Fix |
|-------|-----|
| Duplicate `POSTGRES_DB` in `.env.example` | Removed stray `sandra_art_db` entry; kept `postgres` as bootstrap DB |
| `AZURE_STORAGE_CONTAINER_NAME` mismatch | Aligned `.env.example` with `application.properties` default (`artworks`) |
| Deprecated `hibernate.dialect` and redundant JDBC driver | Removed from all three JPA services |
| Commission `phone` / `city` nullable mismatch vs Flyway | Entity columns set `nullable = false` to match migration |

**Superseded note (cleanup+bug pass, 2026):** the `city` column referenced in the row above no longer exists — it was dropped from auth (`V18`), commission (`V25`), and order (`V14`) migrations after this cleanup pass. See [`docs/project/validation-matrix.md`](../project/validation-matrix.md) for the current state. This doc is a point-in-time record of the 2026-06-18 pass and is left as-is otherwise.

## 3. Build & CI

| Issue | Fix |
|-------|-----|
| No root Maven aggregator | Added root `pom.xml` with reactor modules |
| `artwork-service-ci.yml` misnamed | Renamed to `backend-ci.yml`; builds all backends from reactor |
| Redundant `api-gateway-ci.yml` | Removed (covered by backend CI) |
| `common-security` Spring Security version drift | Import Spring Boot 3.5.5 BOM in `libs/common-security/pom.xml` |

## 4. API Gateway (deprecation cleanup)

| Issue | Fix |
|-------|-----|
| Deprecated `spring-cloud-starter-gateway` | Replaced with `spring-cloud-starter-gateway-server-webflux` |
| Deprecated property prefix `spring.cloud.gateway.*` | Migrated to `spring.cloud.gateway.server.webflux.*` |

## 5. Docker

| Issue | Fix |
|-------|-----|
| `pgadmin4:latest` unpinned | Pinned to `dpage/pgadmin4:8.14` |
| Obsolete `version:` key in compose file | Removed (Compose V2 ignores it) |

## 6. IntelliJ run configs (`.run/`)

| Issue | Fix |
|-------|-----|
| Some configs forced Java 25 | Removed `ALTERNATIVE_JRE_PATH` overrides; use Project SDK Java 21 |
| Postgres before launch on api-gateway | Removed — gateway has no database |
| Docker in IntelliJ run configs | Removed — start Postgres manually: `docker compose up -d postgres` from repo root |
| Postgres started 4× in parallel on compound | Removed postgres from compound and all Before launch tasks |
| Compound order | backends → api-gateway → frontend (Postgres via terminal first) |

## 7. Documentation

Updated to match IntelliJ `.run/` workflow (see root `README.md`) and current init scripts:

- `docs/devops/*-structure.md` (auth, artwork, commission, api-gateway, frontend)
- `docs/devops/repo-structure.md` (added `.run/`)
- `docs/project/team-and-tech-stack.md`
- `agent/intellij-working-directories.txt`
- `agent/Frontend_Post_Migration_Next_Steps.md`
- `agent/Jira_Task_Full_Specs_Sprint2.md` (init script references)
- `agent/design-tokens.md`, `agent/hi-fi-design-review.md`, `agent/ui-ux-practices.md` (demo path links)

Fixed broken `business-canvas.md` links in `docs-index.md`, `project-coordination-scope.md`, `cms-decision.md` (file lives on Google Drive, not in repo).

## 8. Intentionally not in scope (future work)

These were audit findings but are **features or larger refactors**, not cleanup:

- Wire frontend `api.ts` / replace mocks
- Implement missing API contract endpoints (artwork admin CRUD, commission status, auth routes)
- Wire auth login to `admin` table in DB
- Extract shared `ApiResponse` into `libs/` (CORS stays gateway-only; no shared CorsConfig)
- Add automated tests
- Gateway routes for all service health checks / aggregated Swagger
- `scripts/dev.ps1` (superseded by committed `.run/` configs)

## Verification

After pulling these changes:

1. Docker Desktop running → terminal: `docker compose up -d postgres` → **Start All Services** in IntelliJ
2. Or from repo root: `cd libs/common-security && ./mvnw install -DskipTests` then build each app, or use IDE compound config
3. Fresh DB: `docker compose down -v` then start again; confirm three DBs exist and Flyway migrates

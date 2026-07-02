# Onboarding

What you need to know in one pass before touching this codebase.

## What we are building

A custom website for Sandra to:

- Showcase portfolio (wall art, tables, commissions)
- Capture commission inquiries (lead form, not checkout)
- Let Sandra manage artwork and requests in an **admin panel** (in progress)

**Not in MVP:** shopping cart, payment checkout (Helcim planned Sprint 4), live Instagram API, multi-user enterprise auth.

## Repo layout

```text
sandras-art/
├── apps/
│   ├── frontend/           Next.js 14 — public site + future admin
│   ├── api-gateway/        Single public API entry (:8082)
│   ├── artwork-service/    Portfolio + Blob images (:8080)
│   ├── commission-service/ Commission CRUD (:8081)
│   └── auth-service/       Admin JWT login (:8083)
├── libs/common-security/   Shared JWT validate/sign helpers
├── database/init/          Local Postgres bootstrap only
├── docs/                   Team documentation (human + contract)
├── agents/                 This folder — AI onboarding
├── .run/                   IntelliJ run configs (apps only, no Docker)
└── docker-compose.yml      Postgres (+ optional pgAdmin)
```

Open **`sandras-art/`** as the IntelliJ project root — not a single `apps/*` folder.

## Team (who owns what)

| Person | Ask about |
|--------|-------------|
| **Owen** | PM, Erin/client email, frontend lead, Jira |
| **Shiyun** | API design, Spring patterns, architecture |
| **Anagha** | Frontend UI, prototypes, admin UI |
| **Jasmeen** | Schema, Flyway, Postgres |
| **Nikitha** | CI, Azure, gateway deploy |

Do not email the client unless the user is Owen or explicitly authorized.

## Common mistakes (avoid these)

1. **Assuming the frontend calls the API** — most pages still use mock data in `src/lib/data/`.
2. **Calling backend services directly from the browser** — always gateway `:8082`.
3. **Adding Postgres to IntelliJ run configs** — team runs `docker compose up -d postgres` in terminal first.
4. **Using Java 25** — project targets **Java 21**.
5. **Implementing artwork POST/PUT/DELETE without checking** — GET works; admin CRUD endpoints may still be missing.
6. **Hardcoding absolute paths** (`C:\Users\...`) — use repo-relative paths only.
7. **Committing `.env`** — secrets stay local; use `.env.example` as template.
8. **Large unrelated refactors** — capstone deadline; minimal focused diffs.

## Suggested first tasks (typical priorities)

1. Wire commission form → `POST /commissions`
2. Wire admin login → `POST /auth/login` + JWT storage
3. Add artwork mapper + wire portfolio/shop to `GET /artworks`
4. Implement missing admin artwork CRUD on backend, then `/admin/*` UI

See [implementation-status.md](implementation-status.md) for current truth.

## Verify you understand the stack

Before claiming "done," confirm:

- [ ] Postgres is up (`localhost:5433`)
- [ ] Relevant Spring service(s) running
- [ ] Gateway on `:8082` if testing from frontend or Postman public URL
- [ ] `NEXT_PUBLIC_API_URL=http://localhost:8082/api/v1` in `apps/frontend/.env.local`

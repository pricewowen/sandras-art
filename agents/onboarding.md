# Onboarding

What you need to know in one pass before touching this codebase.

## What we are building

A custom website for Sandra to:

- Showcase portfolio and shop (wall art, tables, commissions)
- Capture commission inquiries (lead form, not live checkout)
- Let customers register/sign in; let Sandra manage artwork, commissions, orders, and users in an **admin panel**

**Not live yet:** Stripe card checkout (backend has `LoggingPaymentAdapter` stub only; Purchase button inert), live Instagram API, admin AI assist (planned, not built), forgot-password UI (API exists).

## Repo layout

```text
sandras-art/
├── apps/
│   ├── frontend/           Next.js 16 — public site + admin
│   ├── api-gateway/        Single public API entry (:8082)
│   ├── artwork-service/    Portfolio + Blob images (:8080)
│   ├── commission-service/ Commission CRUD (:8081)
│   ├── auth-service/       JWT login/register (:8083)
│   └── order-service/      Orders CRUD/status (:8084)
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

## Frontend typography & CSS

Course / critique rules (keep these when editing UI):

- Prefer **`px`** for font sizes, spacing, and radii. Do **not** introduce new `rem`/`em` sizes. `apps/frontend/src/globals.css` is maintained in **px**.
- **Maximum two font faces** across the entire site:
  - **Lora** (`--font-display` / `font-display`) — headings and display titles
  - **Source Sans 3** (`--font-ui` / body default) — body, nav, buttons, labels, meta
  - Do **not** import another Google font, add a third `next/font`, or hardcode other families (Inter, Roboto, Arial, etc.). System fallbacks only (`Georgia`, `system-ui`, generic `serif`/`sans-serif`).
- Use at most **5 font sizes**, each divisible by **8**:

| Token | Size | Use |
|-------|------|-----|
| `--font-size-sm` | **16px** | Body, nav, buttons, labels, meta |
| `--font-size-md` | **24px** | Lead copy, prices, card/collection titles |
| `--font-size-lg` | **32px** | Mobile section titles / mid display |
| `--font-size-xl` | **40px** | Desktop section headings |
| `--font-size-2xl` | **48px** | Hero titles |

- Fonts: **Lora** (display) + **Source Sans 3** (UI) only — hard maximum of two faces.
- Colors: reuse existing CSS variables (`--color-bg`, `--color-text`, `--color-surface`, `--color-surface-alt`, `--home-band-*`). Do not add near-duplicate greys.

Defined in `apps/frontend/src/globals.css` `:root`.

## Common mistakes (avoid these)

1. **Assuming nothing is wired** — portfolio, shop, detail pages, commission form, sign-in/sign-up, legal pages, admin artwork CMS, commission inbox (list + detail), listings/works, orders, and users use the real API where applicable.
2. **Calling backend services directly from the browser** — always gateway `:8082`.
3. **Adding Postgres to IntelliJ run configs** — team runs `docker compose up -d postgres` in terminal first.
4. **Using Java 25** — project targets **Java 21**.
5. **Assuming artwork CRUD is missing** — POST/PUT/DELETE exist on backend; admin add/edit UI is wired; delete UI is not yet.
6. **Assuming Stripe payments are live** — `LoggingPaymentAdapter` stub only; Purchase button is inert until Stripe is wired.
7. **Treating Contact details as final** — `Contact.ts` / contact page values are still placeholders until the client confirms.
8. **Hardcoding absolute paths** (`C:\Users\...`) — use repo-relative paths only.
9. **Committing `.env`** — secrets stay local; use `.env.example` as template.
10. **Large unrelated refactors** — capstone deadline; minimal focused diffs.
11. **Adding rem font sizes, a 6th type size, or a third font family** — use the 5-size `px` scale and only Lora + Source Sans 3.

## Suggested first tasks (typical priorities)

1. Admin artwork delete UI (API already supports delete)
2. Wire forgot-password UI to auth-service endpoints (API exists)
3. Live Stripe checkout when merchant account + adapter are ready (stub in place)
4. Sign-in/sign-up are at `/sign-in` and `/sign-up`; `/admin/*` routes are layout-protected

See [implementation-status.md](implementation-status.md) for current truth.

## Verify you understand the stack

Before claiming "done," confirm:

- [ ] Postgres is up (`localhost:5433`)
- [ ] Relevant Spring service(s) running
- [ ] Gateway on `:8082` if testing from frontend or Postman public URL
- [ ] `NEXT_PUBLIC_API_URL=http://localhost:8082/api/v1` in `apps/frontend/.env.local`

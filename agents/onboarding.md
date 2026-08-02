# Onboarding

What you need to know in one pass before touching this codebase.

## What we are building

A custom website for Sandra to:

- Showcase portfolio and shop (wall art, tables, commissions)
- Capture commission inquiries (multi-step form + optional Stripe offer checkout when configured)
- Let customers register/sign in; let Sandra manage artwork, commissions, orders, and users in an **admin panel**

**Needs secrets to go live:** Stripe (`STRIPE_SECRET_KEY`), Instagram feed, and admin AI assist. Configure Instagram + OpenRouter from Desk → **Studio settings** (Key Vault) — not env token fallbacks for those two.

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
├── libs/common-ai/         Shared OpenRouter client + AI settings fetch
├── libs/common-payment/    Shared Stripe Checkout session helper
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

- Font sizes, spacing, and radii use **`px` only**. Do **not** use `rem`/`em` for `font-size`. `apps/frontend/src/globals.css` is maintained in **px**.
- Every `font-size` must be a **whole even number of px** (divisible by **2**): `12px` OK, `13px` bad, `12.5px` bad.
- Every `line-height` must also be a **whole even number of px** (÷2), via `--line-height-*` tokens paired to the type scale (e.g. 16→24, 24→32). **No unitless multipliers** (`1.35`, `1.2`, …) — they compute to fractional px (e.g. `1.35 × 16 = 21.6`). Exception: `line-height: 0` only for logo/image gap kill.
- Canonical stacks (do not drop the fallbacks — keeps Font info to one stack per face):
  - UI: `font-family: var(--font-ui), system-ui, sans-serif;`
  - Display: `font-family: var(--font-display), Georgia, serif;`
- **Maximum two font faces** across the entire site:
  - **Lora** (`--font-display` / `font-display`) — headings and display titles
  - **Source Sans 3** (`--font-ui` / body default) — body, nav, buttons, labels, meta
  - Do **not** import another Google font, add a third `next/font`, or hardcode other families (Inter, Roboto, Arial, etc.). System fallbacks only (`Georgia`, `system-ui`, generic `serif`/`sans-serif`).
- Prefer the shared **5 type tokens** (also even px):

| Token | Size | Use |
|-------|------|-----|
| `--font-size-sm` | **16px** | Body, nav, buttons, labels, meta |
| `--font-size-md` | **24px** | Lead copy, prices, card/collection titles |
| `--font-size-lg` | **32px** | Mobile section titles / mid display |
| `--font-size-xl` | **40px** | Desktop section headings |
| `--font-size-2xl` | **48px** | Hero titles |

- Extra sizes (e.g. `12px`, `14px`, `18px`) are allowed only if they stay **even whole px**.
- **Do not change `font-size` mid-line** inside one text element (no nested span/em with a different size on the same line). Use weight, letter-spacing, or case instead.
- **`clamp()` OK for layout** (padding, gaps, gutters). **Not for `font-size`** — use even px tokens (or media-query token swaps).
- Prefer font weights **400 / 600 / 700**.
- **Warm brand tokens** (umber / ochre / cream) — **not** a white/black-only theme. Reuse CSS variables; do not invent near-duplicate greys or hardcode hex in components.
- **Brand text color** (umber/ochre/`--color-accent-label`) only for **buttons** and **section eyebrows/subtitles** (`.subheading`, e.g. “Get in touch”, “Step 1 of 3”). Not for body, nav, meta, prices, badges, or icons.
- **Dark mode required:** every explicit light-mode color must have a readable dark counterpart (`prefers-color-scheme: dark` / `[data-theme='dark']`).
- **No `color-mix(...)`.** No muted text via alpha/`opacity` on `--color-text`. All colors are explicit hex/rgb/rgba in tokens (then `var(--token)`). Hierarchy via size/weight/spacing or dedicated light+dark muted tokens. Disabled uses explicit disabled tokens, not opacity.
- Spacing on the **2 / 4 / 8** scale (even px). Shared radius and card elevation/border language site-wide.
- Replaced media (`img` / `svg` / `video`) stay **`display: block`** (Tailwind preflight). Do not reintroduce global `vertical-align` on those elements without also setting an inline display — valign is unused on block/flex/grid and shows up as CSS Overview noise.
- **Touch targets ~44×44px** on buttons/nav/filters. **Visible focus** (never bare `outline: none`). Respect **`prefers-reduced-motion`**. `button` vs `Link`; no nested interactive elements.

Defined in `apps/frontend/src/globals.css` `:root`. Cursor rule: `.cursor/rules/frontend-typography.mdc`.

## Common mistakes (avoid these)

1. **Assuming nothing is wired** — portfolio, shop, detail pages, commission form, sign-in/sign-up, legal pages, admin artwork CMS, commission inbox (list + detail), listings/works, orders, and users use the real API where applicable.
2. **Calling backend services directly from the browser** — use the Next BFF (`/api/v1`). Gateway `:8082` is for Postman, RSC/`INTERNAL_API_URL`, and service-to-service.
3. **Adding Postgres to IntelliJ run configs** — team runs `docker compose up -d postgres` in terminal first.
4. **Using Java 25** — project targets **Java 21**.
5. **Assuming artwork CRUD is missing** — POST/PUT/DELETE exist on backend; admin add/edit/delete UI is wired (delete on the edit form).
6. **Assuming Stripe always charges for real** — live charges need `STRIPE_SECRET_KEY`. Without it, set `APP_PAYMENTS_ALLOW_STUB=true` for local/CI `LoggingPaymentAdapter` (no real card charge). Leave stub off in Azure.
7. **Treating Contact details as final** — `contact.ts` / contact page values are still placeholders until the client confirms.
8. **Hardcoding absolute paths** (`C:\Users\...`) — use repo-relative paths only.
9. **Committing `.env`** — secrets stay local; use `.env.example` as template.
10. **Large unrelated refactors** — capstone deadline; minimal focused diffs.
11. **Adding rem/`clamp` font sizes, odd/fractional px sizes, unitless line-heights, mid-line font-size changes, a third font family, raw hex in components, `color-mix`, opacity-muted text, brand-colored body/nav/meta text, or a white/black-only theme** — use even whole `px` for size and line-height, one size per text line, Lora + Source Sans 3 only, warm token + light/dark pairs, brand text only on buttons/eyebrows, and shared spacing/radius/focus rules.

## Suggested first tasks (typical priorities)

1. Sprint 5 handover: admin guide, payments/Stripe notes, Instagram + Studio settings walkthrough
2. Load client content when Sandra/Erin send copy and photos (`contact.ts`, About/Home, CMS images)
3. Confirm production secrets (Stripe, OpenRouter, Instagram) via Studio settings / Key Vault / env

See [implementation-status.md](implementation-status.md) for current truth.

## Verify you understand the stack

Before claiming "done," confirm:

- [ ] Postgres is up (`docker compose up -d postgres` → `localhost:5433`)
- [ ] Relevant Spring service(s) running
- [ ] Gateway on `:8082` for Postman / upstream smoke tests (without it, shop/portfolio return 503 and filters look empty)
- [ ] Frontend `.env.local`: `NEXT_PUBLIC_API_URL=/api/v1` and `INTERNAL_API_URL=http://localhost:8082/api/v1`

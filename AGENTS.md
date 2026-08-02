# Agent instructions — Sandra Armstrong

AI assistants: **start at [`agents/README.md`](agents/README.md)** for onboarding, read order, and links to human docs.

## Non-negotiables

- **Integration branch:** `develop` (not direct commits to `main`)
- **Public API:** browser uses same-origin BFF `/api/v1` (`NEXT_PUBLIC_API_URL`); RSC and the BFF proxy use gateway via `INTERNAL_API_URL` (default `http://localhost:8082/api/v1`)
- **Auth:** JWT is HttpOnly (set by `/api/auth/*`); browser never reads `document.cookie` for the token
- **Postgres:** start manually from repo root — `docker compose up -d postgres` (IntelliJ `.run/` configs do not start Docker)
- **Java 21** — not Java 25
- **Frontend:** catalog, commission form, sign-in/sign-up (`/sign-in`, `/sign-up`, shared admin + customer), and legal pages (`/privacy`, `/terms`) use the **real API** where applicable; sign-up requires a Terms + Privacy checkbox (`acceptedTerms`, client-only); admin artwork CMS, commission inbox (list + detail), listings/works (`/admin/listings`, `/admin/works`), orders, and users are wired — check [`agents/implementation-status.md`](agents/implementation-status.md) before assuming a feature works end-to-end
- **Secrets:** never commit `.env` files
- **Scope:** minimal diffs; do not commit unless the user asks
- **Flyway:** never edit or delete existing `V*.sql` migrations — add a new versioned file for any schema or seed change
- **CSS units:** font sizes, spacing, radii, and **line-heights** in **`px` only** (not `rem`/`em` for type). Font sizes and line-heights must be **whole even px** (÷2): `12px` / `24px` OK, `13px` / `21.6px` not — no unitless line-height multipliers — see [agents/onboarding.md](agents/onboarding.md#frontend-typography--css)
- **Fonts:** maximum **two font faces** site-wide — **Lora** (display) + **Source Sans 3** (UI). Do not import or use a third family
- **Type scale:** prefer the 5 tokens 16 / 24 / 32 / 40 / 48; any extra size still even whole px. Do not change `font-size` mid-line within an element. `clamp()` OK for layout, not for `font-size`
- **Color:** warm brand tokens + **light/dark pairs** (not white/black-only). Colors only via CSS variables. Brand **text** color only for buttons and section eyebrows/subtitles (e.g. “Get in touch”, “Step 1 of 3”) — not body/nav/meta. **No `color-mix`** / no muted text via opacity. Spacing on **2/4/8**; shared radius/elevation; ~44px touch targets; visible focus; `prefers-reduced-motion`

## Quick links

| Topic | Doc |
|-------|-----|
| Full agent guide | [`agents/README.md`](agents/README.md) |
| What's built vs missing | [`agents/implementation-status.md`](agents/implementation-status.md) |
| Local setup | [`README.md`](README.md) |
| API contract | [`docs/api/contract.md`](docs/api/contract.md) |
| Git & commits | [`docs/ops/branching.md`](docs/ops/branching.md) |

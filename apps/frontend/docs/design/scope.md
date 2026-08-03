# Design scope

What the Sandra Armstrong frontend covers for layout, pages, and user interaction.

**Status:** Sprint 5 (2026-07-30)

## Public site (MVP)

| Area | Routes |
|------|--------|
| Home | `/` |
| Portfolio | `/portfolio`, `/portfolio/[id]` |
| Shop | `/shop`, `/shop/[id]`, `/shop/[id]/purchase` (Stripe when configured) |
| Commission | `/commission` (multi-step) |
| About | `/about` |
| Contact | `/contact` |
| Legal | `/privacy`, `/terms` (Alberta PIPA; Sandra Armstrong) |
| Sign in | `/sign-in` + auth modal (shared admin + customer) |
| Sign up | `/sign-up` + auth modal (Terms + Privacy checkbox) — **in MVP** |
| Customer account | `/account`, `/account/commissions`, `/account/orders` |
| Admin CMS | `/admin/dashboard`, listings, works, artworks new/edit/delete, commissions, orders, users, Studio settings |

## Shared layout

Every public page uses the same:

- **Header** — logo (image), primary nav (**Commission · Shop · Portfolio · About · Contact**), utility **Sign in**
- **Footer** — Explore links (primary + Sign in), **Privacy Policy** · **Terms of Use**, social link(s), minimal height
- **Color system** — warm brand tokens (white/cream + umber/ochre) with light and dark pairs — **not** white/black-only; see `ui-ux-practices.md`
- **Typography** — Lora for display headings; Source Sans 3 for nav, body, and forms; even whole `px` sizes only; no mid-line size changes
- **Spacing / a11y** — 2/4/8 scale; ~44px touch targets; visible focus; `prefers-reduced-motion`

## In scope (built through Sprint 4)

- Live **Instagram** feed on Home — Graph API via Key Vault token (Desk → Studio settings); cards use post `permalink`; soft-fail error notice if missing/fail
- Customer **sign-up** with required Terms + Privacy acceptance (`acceptedTerms`)
- Admin portfolio/shop **CMS** (listings, works, artwork CRUD including delete), dashboard, commission inbox, orders, SUPER_ADMIN users, Studio settings
- Admin **AI assist** — Suggest (describe) on artwork form; Summarize / Draft reply on commission detail (advisory drafts; no categorize/moderate UI)
- Multi-step commission form with reference photo upload; required Terms + Privacy checkbox on submit; client mapper packs extras into API fields
- Shop checkout and commission offer payment — Stripe when `STRIPE_SECRET_KEY` set; stub only when `APP_PAYMENTS_ALLOW_STUB=true`
- Auth modal with mobile-friendly scroll

## Out of scope / deferred

- Partial commission deposits / progress invoices (customer pays full offer to start)
- Public customer reviews / testimonials
- Homepage category cards driven by API (still static)

## Assets

Placeholder images live under `public/images/` (brand, hero, portfolio, studio, process, textures).

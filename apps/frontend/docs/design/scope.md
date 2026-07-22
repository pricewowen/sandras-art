# Design scope

What the Sandra Armstrong frontend covers for layout, pages, and user interaction.

**Status:** mid-Sprint 4 (2026-07-20)

## Public site (MVP)

| Area | Routes |
|------|--------|
| Home | `/` |
| Portfolio | `/portfolio`, `/portfolio/[id]` |
| Shop | `/shop`, `/shop/[id]` (Purchase / Stripe stub) |
| Commission | `/commission` (multi-step) |
| About | `/about` |
| Contact | `/contact` |
| Legal | `/privacy`, `/terms` (Alberta PIPA; Sandra Armstrong) |
| Sign in | `/sign-in` + auth modal (shared admin + customer) |
| Sign up | `/sign-up` + auth modal (Terms + Privacy checkbox) — **in MVP** |
| Customer account | `/account` (placeholder; history TBD) |
| Admin CMS | `/admin/dashboard`, listings, works, artworks new/edit, commissions, orders, users |

## Shared layout

Every public page uses the same:

- **Header** — logo (image), primary nav (**Commission · Shop · Portfolio · About · Contact**), utility **Sign in**
- **Footer** — Explore links (primary + Sign in), **Privacy Policy** · **Terms of Use**, social link(s), minimal height
- **Color system** — white `#FFFFFF` and black `#000000`; single theme (see `ui-ux-practices.md`)
- **Typography** — serif for display headings and quotes; sans for nav, body, and forms

## In scope (mid-Sprint 4)

- Static **Instagram** section on Home — mock image grid with links to the profile (not a live API feed)
- Customer **sign-up** with required Terms + Privacy acceptance (`acceptedTerms`)
- Admin portfolio/shop **CMS** (listings, works, artwork CRUD), dashboard, commission inbox, orders, SUPER_ADMIN users
- Multi-step commission form with reference photo upload; client mapper packs extras into API fields
- Auth modal with mobile-friendly scroll

## Out of scope / deferred

- Forgot password UI — incomplete (API exists)
- Checkout / pay online — Stripe **stub** only
- Instagram **live** API feed — later sprint
- Account commission/order **history** — TBD
- **Public reviews** — **cancelled**

## Assets

Placeholder images live under `public/images/` (brand, hero, portfolio, studio, process, textures).

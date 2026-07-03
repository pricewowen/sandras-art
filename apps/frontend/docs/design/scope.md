# Design scope

What the Sandra's Art frontend demo covers for layout, pages, and user interaction.

## Public site (MVP)

| Area | Routes |
|------|--------|
| Home | `/` |
| Portfolio | `/portfolio`, `/portfolio/[id]` |
| Shop | `/shop`, `/shop/[id]` |
| Commission | `/commission` |
| About | `/about` |
| Contact | `/contact` |
| Public sign-in | `/sign-in` (shared admin + customer) |
| Customer account | `/account` (placeholder; Sprint 5) |
| Admin | `/admin/commissions`, `/admin/commissions/[id]` (partial) |

## Shared layout

Every public page uses the same:

- **Header** — logo (image), primary nav, utility **Sign in** link
- **Footer** — social link(s), minimal height
- **Color system** — white `#FFFFFF` and black `#000000`; single theme (see `ui-ux-practices.md`)
- **Typography** — serif for display headings and quotes; sans for nav, body, and forms

## In scope (demo)

- Static **Instagram** section on Home — mock image grid with links to the profile (not a live API feed)

## Out of scope for this pass

- Admin portfolio CMS — in progress (sign-in at `/sign-in` wired; commission inbox wired)
- Checkout / pay online — later sprint
- Instagram **live** API feed — later sprint
- Customer registration — Sprint 5 (sign-in reuses `/sign-in`)

## Assets

Placeholder images live under `public/images/` (brand, hero, portfolio, studio, process, textures).

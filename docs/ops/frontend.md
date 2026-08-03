# Frontend structure (`apps/frontend`)

Next.js 16 App Router application. Public UI migrated from a local demo prototype (2026-06-18). Browser API calls go through the **same-origin BFF** (`NEXT_PUBLIC_API_URL=/api/v1`). RSC and Route Handlers use the gateway via `INTERNAL_API_URL`.

**Team role:** Frontend — Owen (Anagha assistance)  
**Related Jira:** PROJ-24, PROJ-25, PROJ-27  
**Last aligned:** 2026-07-30

## Layout

```
apps/frontend/
├── src/
│   ├── app/                    # App Router pages (public + admin) + /api/auth/* + /api/v1/*
│   ├── components/             # UI (home, browse, auth, admin, legal, layout, …)
│   ├── lib/
│   │   ├── api/                # API client modules (catalog, commission, auth, orders, AI, studio)
│   │   ├── auth/               # Session helpers (HttpOnly cookie via BFF)
│   │   ├── server/             # BFF helpers (cookie, CSRF, gateway proxy)
│   │   ├── data/               # Static content (contact placeholders, nav) + Instagram Graph fetch
│   │   ├── mappers/            # API DTO → UI type mapping
│   │   └── validation/         # Client-side form validation (incl. acceptedTerms)
│   ├── types/
│   │   ├── artwork.ts          # UI display types
│   │   └── index.ts            # Backend DTO types
│   ├── proxy.ts                # Decode-only cookie/role redirects for `/account` and `/admin` (UX gate)
│   └── globals.css             # Design system + auth modal scroll + legal pages
├── public/                     # Images, videos, brand assets
└── docs/                       # Design scope and page specs
```

## Routes

| Route | Description |
|-------|-------------|
| `/` | Home — video hero, feature rows, Available Now strip, Instagram feed, category cards |
| `/portfolio` | Portfolio gallery with filters and pagination |
| `/portfolio/[id]` | Portfolio detail (API) |
| `/shop` | Shop gallery (available + sold, API) |
| `/shop/[id]` | Shop detail; Purchase → `/shop/[id]/purchase` (`ShopPurchaseForm` + `checkoutArtwork`) |
| `/checkout/success`, `/checkout/cancel` | Stripe Checkout return pages |
| `/commission` | Multi-step commission request form (API) |
| `/about` | Artist bio and process |
| `/contact` | Contact information (static; values in `contact.ts` are placeholders until confirmed) |
| `/sign-in` | Shared sign-in (admin + customer); session role from `/api/auth/session` routes destination |
| `/sign-up` | Customer registration; requires Terms + Privacy checkbox |
| `/forgot-password` | Request password reset email |
| `/reset-password` | Set new password from email token |
| `/verify-email`, `/verify-pending`, `/confirm-email-change` | Email verification / email-change landings |
| `/account` | Customer account settings (profile + password) |
| `/account/commissions` | Customer commission request history |
| `/account/commissions/[id]` | Customer commission detail (read-only + pay offer when awaiting payment) |
| `/account/orders` | Customer shop order history |
| `/account/orders/[id]` | Customer order detail (read-only) |
| `/account/settings` | Redirects to `/account` |
| `/request/access/[token]` | Guest commission offer access / pay link |
| `/order/access/[token]` | Guest shop order access |
| `/admin` | Redirects toward admin home |
| `/admin/login` | Redirect → `/sign-in` |
| `/admin/dashboard` | Admin overview |
| `/admin/account` | Admin account settings |
| `/admin/listings` | Admin shop listings |
| `/admin/works` | Admin portfolio works |
| `/admin/artworks/new`, `/admin/artworks/[id]/edit` | Artwork CMS create/edit/delete |
| `/admin/commissions` | Admin commission inbox (JWT) |
| `/admin/commissions/[id]` | Commission detail — Send offer / Decline; AI summarize / draft reply |
| `/admin/orders` | Admin shop orders inbox |
| `/admin/orders/[id]` | Order detail — fulfillment status |
| `/admin/users` | User management (customers for ADMIN+; staff for SUPER_ADMIN) |
| `/admin/users/new`, `/admin/users/admin/[id]`, `/admin/users/customer/[id]` | Staff create / user detail |
| `/admin/settings` | Studio settings — OpenRouter key (SUPER_ADMIN rotate), Instagram token |
| `/privacy` | Privacy Policy (Alberta PIPA; Sandra Armstrong) |
| `/terms` | Terms of Use (Alberta Internet Sales Contract Regulation disclosures) |

## Legal & consent

| Item | Detail |
|------|--------|
| Shell | `components/legal/LegalPageShell.tsx` — warm full-width surface; `.subheading` brand accent on “Studio policies” only |
| Identity on legal pages | **Sandra Armstrong** |
| Footer | `footerLegalLinks` in `siteNav.ts` → Privacy Policy, Terms of Use |
| Sign-up | Required `acceptedTerms` checkbox linking to `/terms` and `/privacy` (`lib/validation/signUp.ts`). Validated client-side only; not sent to `/auth/register` |
| Auth overflow (mobile) | `.auth-modal__body` and standalone `.auth-page .sign-in-card` scroll when content exceeds viewport |

## Data layer

| Source | Path | Status |
|--------|------|--------|
| Mock contact / nav | `src/lib/data/contact.ts`, `siteNav.ts` | **In use** (contact is placeholder until client content) |
| Instagram live feed | `resolveInstagramAccessToken.ts` + `fetchLiveInstagramPosts.ts` + `InstagramFeed.tsx` | Token from auth Key Vault via internal endpoint; error notice if unavailable |
| API client | `src/lib/api/` | **In use** — catalog, commission, auth, orders, Admin AI (describe / summary / draft), Studio settings |
| Artwork mapper | `src/lib/mappers/artwork.ts` | **In use** |
| Commission mapper | `src/lib/mappers/commission.ts` | **In use** — packs UI fields into API payload |
| Backend DTOs | `src/types/index.ts` | **In use** |
| UI types | `src/types/artwork.ts` | **In use** |

## Environment

Copy `.env.example` to `.env.local`:

```env
NEXT_PUBLIC_API_URL=/api/v1
INTERNAL_API_URL=http://localhost:8082/api/v1
```

Required for local full-stack dev (portfolio, shop, commission, auth, admin). See [httponly-bff.md](httponly-bff.md).  
`next.config.js` includes Azure Blob `remotePatterns` for artwork images from API storage.

## API integration status

| Feature | UI | API helper | Wired |
|---------|-----|------------|-------|
| Portfolio listing | Complete | `getArtworks()` | Yes (`listing=portfolio`) |
| Shop listing | Complete | `getArtworks()` | Yes (`listing=shop`) |
| Artwork detail | Complete | `getArtworkById()` | Yes |
| Home Available Now | Complete | `getArtworks()` | Yes |
| Commission form | Complete | `submitCommission()` | Yes (+ Terms/Privacy checkbox) |
| Sign-in | Complete | `login()` | Yes |
| Sign-up | Complete | `registerCustomer()` | Yes (+ terms checkbox) |
| Admin commissions list | Complete | `getCommissions()` | Yes |
| Admin commission detail | Complete | `getCommissionById()`, `sendCommissionOffer()`, decline | Yes |
| Customer commission pay | Complete | `checkoutCommission()` | Yes — full offer; Stripe or stub |
| Admin listings / works CMS | Complete | artwork CRUD helpers | Yes — create/edit/delete |
| Admin orders list / detail | Complete | `getOrders()`, status | Yes |
| Studio settings | Complete | AI + Instagram settings helpers | Yes — `/admin/settings` |
| Admin AI helpers | Complete | describe / commission summary / draft reply | Yes — advisory drafts only (no categorize/moderate UI) |
| Shop checkout | ShopPurchaseForm | `checkoutArtwork()` | Yes — Stripe when `STRIPE_SECRET_KEY` set; stub only when `APP_PAYMENTS_ALLOW_STUB=true` |

## Local dev

Use IntelliJ **frontend** or **Start All Services** (`.run/` — see root [README.md](../../README.md)).

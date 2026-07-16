# Frontend structure (`apps/frontend`)

Next.js 16 App Router application. Public UI migrated from a local demo prototype (2026-06-18). API calls go through the **API gateway** (`NEXT_PUBLIC_API_URL`).

**Team role:** Frontend — Owen (Anagha assistance)  
**Related Jira:** PROJ-24, PROJ-25, PROJ-27

## Layout

```
apps/frontend/
├── src/
│   ├── app/                    # App Router pages (public + admin)
│   ├── components/             # UI components (home, portfolio, shop, layout, etc.)
│   ├── lib/
│   │   ├── api.ts              # API client (catalog, commission, login)
│   │   ├── data/               # Static mock data (contact, instagram, nav)
│   │   ├── mappers/            # API DTO → UI type mapping
│   │   └── validation/         # Client-side form validation
│   ├── types/
│   │   ├── artwork.ts          # UI display types
│   │   └── index.ts            # Backend DTO types
│   └── globals.css             # Design system
├── public/                     # Images, videos, brand assets
└── docs/                       # Design scope and page specs
```

## Routes

| Route | Description |
|-------|-------------|
| `/` | Home — video hero, feature rows, Available Now strip, Instagram feed, category cards |
| `/portfolio` | Portfolio gallery with filters and pagination |
| `/portfolio/[id]` | Portfolio detail (API) |
| `/shop` | Shop gallery (available pieces only, API) |
| `/shop/[id]` | Shop detail with contact-to-purchase CTA (API) |
| `/commission` | Commission request form (API) |
| `/about` | Artist bio and process |
| `/contact` | Contact information |
| `/sign-in` | Shared sign-in (admin + customer); JWT `role` → admin or customer destination |
| `/account` | Customer account (placeholder; Sprint 5 reviews/history) |
| `/admin` | Redirects to `/admin/commissions` |
| `/admin/login` | Legacy redirect → `/sign-in` |
| `/admin/commissions` | Admin commission inbox (JWT; shared `/admin` layout guard) |
| `/admin/commissions/[id]` | Commission request detail — reply, Accept / Decline |
| `/admin/orders` | Admin shop orders inbox |
| `/admin/orders/[id]` | Order detail — fulfillment status updates |
| `/privacy` | Privacy policy |
| `/terms` | Terms of use |

## Data layer

| Source | Path | Status |
|--------|------|--------|
| Mock contact / nav / Instagram | `src/lib/data/contact.ts`, `siteNav.ts`, `instagramPosts.ts` | **In use** (static content) |
| API client | `src/lib/api.ts` | **In use** — catalog, detail, commission |
| Artwork mapper | `src/lib/mappers/artwork.ts` | **In use** — list + detail pages |
| Backend DTOs | `src/types/index.ts` | **In use** |
| UI types | `src/types/artwork.ts` | **In use** — display shape after mapping |

## Environment

Copy `.env.example` to `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8082/api/v1
```

Required for local full-stack dev (portfolio, shop, commission, admin login).  
`next.config.js` includes Azure Blob `remotePatterns` for artwork images from API storage.

## API integration status

| Feature | UI | API helper | Wired |
|---------|-----|------------|-------|
| Portfolio listing | Complete | `getArtworks()` | Yes (`listing=portfolio`) |
| Shop listing | Complete | `getArtworks()` | Yes (`listing=shop`) |
| Artwork detail | Complete | `getArtworkById()` | Yes |
| Home Available Now | Complete | `getArtworks()` | Yes |
| Commission submit | Complete | `submitCommission()` | Yes |
| Sign-in | Complete | `login()` | Yes (`/sign-in`, shared admin + customer UI) |
| Admin commissions list | Complete | `getCommissions()` | Yes |
| Admin commission detail | Complete | `getCommissionById()`, `replyToCommission()`, `updateCommissionStatus()` | Yes |
| Admin orders list | Complete | `getOrders()` | Yes |
| Admin order detail | Complete | `getOrderById()`, `updateOrderStatus()` | Yes |
| Admin portfolio CMS | Not started | — | No |

## Remaining work

1. **Build admin portfolio CMS** — Wire to artwork CRUD endpoints.
2. **Admin dashboard layout** — Nav tabs per PROJ-140 (Dashboard, Portfolio, Requests).

## Local dev

Use IntelliJ **frontend** or **Start All Services** (`.run/` — see root [README.md](../../README.md)).

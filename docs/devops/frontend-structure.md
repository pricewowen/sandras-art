# Frontend structure (`apps/frontend`)

Next.js 14 App Router application. Public UI migrated from a local demo prototype (2026-06-18). All future API calls go through the **API gateway** (`NEXT_PUBLIC_API_URL`).

**Team role:** Frontend — Owen (Anagha assistance)  
**Related Jira:** PROJ-24, PROJ-25, PROJ-27

## Layout

```
apps/frontend/
├── src/
│   ├── app/                    # App Router pages
│   ├── components/             # UI components (home, portfolio, shop, layout, etc.)
│   ├── lib/
│   │   ├── api.ts              # API client (portfolio wired)
│   │   ├── data/               # Mock data (artworks, contact, instagram, nav)
│   │   ├── mappers/            # API DTO → UI type mapping
│   │   └── validation/         # Client-side form validation
│   ├── types/
│   │   ├── artwork.ts          # UI mock types (in use)
│   │   └── index.ts            # Backend DTO types (dormant, for API wiring)
│   └── globals.css             # Design system
├── public/                     # Images, videos, brand assets
└── docs/                       # Design scope and page specs (from demo)
```

## Routes

| Route | Description |
|-------|-------------|
| `/` | Home — video hero, feature rows, Available Now strip, Instagram feed, category cards |
| `/portfolio` | Portfolio gallery with filters and pagination |
| `/portfolio/[id]` | Portfolio detail |
| `/shop` | Shop gallery (available pieces only) |
| `/shop/[id]` | Shop detail with contact-to-purchase CTA |
| `/commission` | Commission request form |
| `/about` | Artist bio and process |
| `/contact` | Contact information |
| `/sign-in` | Admin sign-in UI (mock in current build) |
| `/privacy` | Privacy policy |
| `/terms` | Terms of use |

**Removed (deferred):** `/admin/*` placeholder routes from the pre-migration frontend. Admin CMS to be built when backend admin endpoints are ready.

## Data layer

| Source | Path | Status |
|--------|------|--------|
| Mock artworks | `src/lib/data/artworks.ts` | **In use** (shop, home, detail pages) |
| Mock contact / nav / Instagram | `src/lib/data/contact.ts`, `siteNav.ts`, `instagramPosts.ts` | **In use** |
| API client | `src/lib/api.ts` | **In use** — portfolio listing |
| Artwork mapper | `src/lib/mappers/artwork.ts` | **In use** — portfolio listing |
| Backend DTOs | `src/types/index.ts` | **In use** — portfolio listing |
| UI types | `src/types/artwork.ts` | **In use** — mock data shape |

## Environment

Copy `.env.example` to `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8082/api/v1
```

`next.config.js` includes Azure Blob `remotePatterns` for when artwork images are served from API storage.

## API integration status

| Feature | UI | API helper | Wired |
|---------|-----|------------|-------|
| Portfolio listing | Complete | `getArtworks()` | Yes (`listing=portfolio`) |
| Shop listing | Complete | `getArtworks()` | Yes (`listing=shop`) |
| Commission submit | Complete (mock delay) | `submitCommission()` | No |
| Admin sign-in | Complete (mock delay) | `login()` | No |
| Admin CMS | Not started | — | No |

## Post-migration gaps (future work)

1. **Wire artwork detail pages** — Reuse `lib/mappers/artwork.ts` for `/portfolio/[id]` and `/shop/[id]`.
2. **Wire commission form** — Replace mock submit with `POST /commissions`. Medium effort; field names largely align.
3. **Wire admin auth** — JWT storage, protected routes, middleware. Medium effort.
4. **Build admin CMS** — Dashboard, portfolio management, commission requests. Not in demo scope; old frontend had placeholders only.

## Backup

Pre-migration snapshots are kept outside this repo in the PM workspace backup folder (2026-06-18 frontend migration).

## Local dev

Use IntelliJ **frontend** or **Start All Services** (`.run/` — see root [README.md](../../README.md)).

**Terminal fallback:**

```bash
cd apps/frontend
npm install
npm run dev
```

Runs on `http://localhost:3000`. Gateway expected at `http://localhost:8082/api/v1`.

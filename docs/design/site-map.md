# MVP Site Map — Sandra Armstrong

**Project:** Sandra Armstrong  
**Author:** Anagha Roy  
**Version:** 0.2  
**Last updated:** 2026-07-20 (mid-Sprint 4)

**Diagram:** [site-map.svg](site-map.svg)  
**Canonical nav:** `apps/frontend/src/lib/data/siteNav.ts`  
**Frontend detail:** `apps/frontend/docs/pages/site-map.md`

---

## Pages

### Home

Main landing page with links to:

- Commission
- Shop
- Portfolio
- About
- Contact

### About

Artist profile, background, and story.

### Portfolio

Main gallery with categories:

- Wall Art
- Tables

(Commissions category filter: future, not current UI.)

### Shop

Available pieces for purchase (Purchase → Stripe Checkout when secret key is set; stub only when `APP_PAYMENTS_ALLOW_STUB=true`).

### Commission Form

Multi-step lead capture for custom artwork requests.

Fields include:

- Name, email, optional phone, address (pickup/dropoff)
- Piece type, environment, shape/dimensions, mounting
- Timeline, budget
- Inspiration, constraints, description
- Reference photos

(Client mapper packs extras into API fields.)

### Contact

Simple page with:

- Email
- Instagram
- Optional phone number

### Legal

- Privacy Policy (`/privacy`) — Alberta PIPA; Sandra Armstrong
- Terms of Use (`/terms`)

Footer links to both.

### Auth

- Sign in (`/sign-in` + auth modal) — shared JWT; admin → dashboard; customer → home `/`
- Sign up (`/sign-up` + auth modal) — **in MVP**; Terms + Privacy checkbox (`acceptedTerms`)
- Forgot password — **done** (`/forgot-password` → email link → `/reset-password?token=…`; needs SMTP + `FRONTEND_BASE_URL`)

### Account

Account settings (`/account`) — profile + password. Requests (`/account/commissions`, detail `/account/commissions/[id]`) and Orders (`/account/orders`, detail `/account/orders/[id]`). `/account/settings` redirects to `/account`. Route guards: `src/proxy.ts` (decode-only UX redirect).

### Admin

CMS built: dashboard, listings, works, artworks new/edit/delete, commission requests (offer / decline + AI helpers), orders, users (SUPER_ADMIN), Studio settings (`/admin/settings`). `/admin/login` → `/sign-in`.

---

## Navigation (actual)

**Primary** (`mainNavLinks`): Home · Commission · Shop · Portfolio · About · Contact  

**Header** (discovery only; logo = Home):  
`Commission · Shop · Portfolio · About · Contact`  

**Guest:** same + Sign in  

**Signed-in customer:** same + Account menu → Requests · Orders · Account settings · Sign out  

**Admin desk:** `Dashboard · Listings · Works · Requests · Orders` + Account menu → Studio settings · Account settings · Sign out  

**SUPER_ADMIN:** same desk nav; Users lives in Account menu  

**Footer Explore:** primary routes + Sign in  

**Footer Legal:** Privacy Policy · Terms of Use

---

## User flows

### Portfolio browsing

Home → Portfolio → Select category (Wall Art / Tables) → Artwork details

### Shop browsing

Home → Shop → Piece detail → Purchase (Stripe when configured)

### Commission request

**Path A:** Home → Commission Form → Fill multi-step form → Submit → Success message

**Path B:** Home → Portfolio → Artwork detail → Request Similar Piece → Commission Form → Submit → Success

### About page

Home → About → Artist profile / background story

### Contact

Home → Contact → Instagram / Email

### Auth / admin

`/sign-in` (or auth modal) → **admin** → `/admin/dashboard` (+ CMS); **customer** → `/account` or prior page. Sign up in MVP. Auth modal scrolls on mobile.

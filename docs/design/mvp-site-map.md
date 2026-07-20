# MVP Site Map — Sandra's Art

**Project:** Sandra's Art  
**Author:** Anagha Roy  
**Version:** 0.2  
**Last updated:** 2026-07-20 (mid-Sprint 4)

**Diagram:** [mvp-site-map-diagram.svg](mvp-site-map-diagram.svg)  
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

Available pieces for purchase (Purchase / Helcim checkout stub on detail).

### Commission Form

Multi-step lead capture for custom artwork requests.

Fields include:

- Name, email, optional phone, city, province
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

- Sign in (`/sign-in` + auth modal) — shared JWT; admin → dashboard; customer → account/prior page
- Sign up (`/sign-up` + auth modal) — **in MVP**; Terms + Privacy checkbox (`acceptedTerms`)
- Forgot password — UI incomplete (API exists)

### Account

Placeholder (`/account`). History TBD. Public reviews **cancelled**.

### Admin

CMS built: dashboard, listings, works, artworks new/edit, commission requests, orders, users (SUPER_ADMIN). Legacy `/admin/login` → `/sign-in`.

---

## Navigation (actual)

**Primary** (`mainNavLinks`): Home · Commission · Shop · Portfolio · About · Contact  

**Header** (no Home): Commission · Shop · Portfolio · About · Contact  

**Footer Explore:** primary routes + Sign in  

**Footer Legal:** Privacy Policy · Terms of Use  

**Admin header:** Listings · Works | Requests · Orders (+ Users for SUPER_ADMIN)

---

## User flows

### Portfolio browsing

Home → Portfolio → Select category (Wall Art / Tables) → Artwork details

### Shop browsing

Home → Shop → Piece detail → Purchase (stub)

### Commission request

**Path A:** Home → Commission Form → Fill multi-step form → Submit → Success message

**Path B:** Home → Portfolio → Artwork detail → Request Similar Piece → Commission Form → Submit → Success

### About page

Home → About → Artist profile / background story

### Contact

Home → Contact → Instagram / Email

### Auth / admin

`/sign-in` (or auth modal) → **admin** → `/admin/dashboard` (+ CMS); **customer** → `/account` or prior page. Sign up in MVP. Auth modal scrolls on mobile.

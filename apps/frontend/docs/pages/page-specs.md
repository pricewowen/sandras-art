# Page specs

Per-page layout, content sections, and how users interact. Aligns with `design/ui-ux-practices.md` (colors, typography, spacing, accessibility).

**Status:** Sprint 4 (2026-07-23)

---

## Global (all public pages)

| Element | Behavior |
|---------|----------|
| Header | Logo links home. Primary nav shows active page (same accent style as filters). Sign in opens the auth modal (or `/sign-in`); Sign up available from the modal / `/sign-up`. |
| Footer | Thin; Instagram (and optional social). **Explore** mirrors primary routes plus Sign in. **Legal:** Privacy Policy · Terms of Use. Same treatment on every page. |
| Mobile nav | Hamburger under 768px. Touch targets 44–48px. |
| Auth modal | Sign in / Sign up overlay. Body scroll locks while open; dialog body scrolls on short viewports (`overflow-y: auto`). |
| H1 | One main H1 per page. |
| Colors | Warm brand tokens (cream/white surfaces, umber/ochre accents) with **light and dark pairs**. Header/footer use dark chrome tokens. Home sections may alternate surface tokens (e.g. cream bands). Primary buttons use warm accents — not blue. Colors only via CSS variables. |
| Main content | Full-bleed section backgrounds; shared `--content-gutter` and max-width container align header, main, and footer content. |

**Primary nav order** (from `siteNav.ts` `mainNavLinks`): Home · Commission · Shop · Portfolio · About · Contact. Header omits Home (logo links home).

---

## Home (`/`)

Layout follows the E J Wood Fine Art reference pattern (Impulse theme): full-width hero banners, centered rich-text strips, 50/50 feature rows, collection grids, about row, logo bar, commission hero, Instagram grid, and category collection cards. Warm light/dark tokens apply throughout.

### Sections (in order)

1. **Hero (550px)** — full-width image, bottom-centered subtitle + title + single CTA button.
2. **Rich text** — centered narrow quote block.
3. **Feature row** — image left, text right: commissions spotlight with subheading, body copy, button.
4. **Collection grid** — centered section title + 4-column product grid (square images, title + price).
5. **About feature row** — text left, image right: artist bio with CTA to About.
6. **Logo bar** — horizontal studio highlights strip.
7. **Second collection grid** — e.g. Wall Art category.
8. **Commission hero (450px)** — centered overlay text + inverse button.
9. **Feature row** — portfolio spotlight with shop CTA.
10. **Studio + Instagram** (alt surface band) — “Latest from the studio”, `N of {media_count} posts`, live Graph feed. Cards are thumbnails with Explore-style type badges and hover likes/comments; link to post `permalink`. Soft-fail error notice when token is missing or fetch fails.
11. **Category collections** (white band) — 3 square collection cards with divider above.
12. **Footer**

**Scroll behavior:** Normal document scroll (no snap). Section spacing uses full-bleed `home-band` backgrounds with internal padding (bands stack flush; no inter-section margins).

### User interaction

| Action | Result |
|--------|--------|
| Click artwork tile | Navigate to `/portfolio/[id]` |
| Click hero / feature / collection CTA | Navigate to linked page |
| Click nav link | Navigate to that page |
| Tap logo | Return home |

### Responsive

| Breakpoint | Layout |
|------------|--------|
| Mobile | Hero text bottom-centered. Feature rows stack (image then text). Product grid 2 columns. Instagram 2 columns. |
| Tablet | Product grid 2 columns. Instagram 4 columns. |
| Desktop | Feature rows 50/50 with inset margins. Product grid 4 columns. Instagram 4 columns (2 rows). Category cards 3 columns. |

---

## Portfolio (`/portfolio`)

### Sections

1. **H1** — e.g. "Portfolio"
2. **Category filters** — All · Wall Art · Tables (same active-state pattern as nav)
3. **Artwork grid** — cards with image, title, dimensions
4. **Pagination** — prev/next or page numbers below grid
5. **Footer**

### User interaction

| Action | Result |
|--------|--------|
| Tap filter | Grid updates; active filter clearly styled |
| Tap card (anywhere) | Navigate to `/portfolio/[id]` |
| Filter returns zero items | Empty message + link to Commission |
| While loading | Skeleton or spinner |
| Paginate | Load next/previous page of results |

### Responsive

| Breakpoint | Grid |
|------------|------|
| Mobile | 1 column; filters horizontal scroll if needed |
| Tablet | 2 columns |
| Desktop | 3–4 columns |

---

## Artwork detail (`/portfolio/[id]`)

### Sections

1. **Back to Portfolio** link
2. **Image** — primary artwork photo (lazy-load; descriptive alt text)
3. **Title** (title case), **price**, optional **Sold** badge
4. **Metadata** — dimensions, materials (same text color; label + value pairs)
5. **Description**
6. **Request Similar Piece** — primary button → `/commission`
7. **Footer**

### User interaction

| Action | Result |
|--------|--------|
| Back link | Return to `/portfolio` |
| Request Similar Piece | Open commission form |
| Invalid or missing ID | Friendly error message (not a blank page) |

### Responsive

| Breakpoint | Layout |
|------------|--------|
| Mobile | Image full width on top; details stacked below; CTA full width |
| Desktop | Image left, details right |

---

## Shop (`/shop`, `/shop/[id]`)

Browse available pieces. Detail shows price and a **Purchase** CTA → `/shop/[id]/purchase`. `ShopPurchaseForm` collects buyer + Calgary pickup/drop-off fulfillment, then calls `checkoutArtwork()` → `POST /artworks/:id/checkout`. Stripe Checkout when `STRIPE_SECRET_KEY` is set; logging stub message otherwise. After payment, the Stripe webhook marks the piece sold and creates a shop order.

---

## Commission (`/commission`)

Multi-step form. Client mapper packs extras into existing API fields (e.g. environment/mounting into description; inspiration → `stylePreferences`; constraints → `colorPreferences`; shape/sizes → `dimensions`).

### Steps

1. **Contact** — first name, last name, email, optional phone, Calgary fulfillment (pickup or drop-off; address required for drop-off)
2. **Project** — piece type, environment, shape/dimensions, mounting, timeline, budget
3. **Creative brief** — inspiration, constraints, description, reference photos (upload), required Terms + Privacy checkbox (`acceptedTerms`, client-only)

### User interaction

| Action | Result |
|--------|--------|
| Complete required fields per step | Advance / enable continue |
| Submit (valid) | Loading state → success confirmation (`aria-live` for screen readers) |
| Submit (invalid) | Inline errors under fields; do not rely on color alone |
| Submit while loading | Button disabled (prevent double submit) |

Required fields marked with `*`. Labels above inputs; placeholders are hints only. Phone is optional.

### Responsive

| Breakpoint | Layout |
|------------|--------|
| Mobile | Single column; full-width primary actions |
| Tablet+ | Two columns where appropriate (e.g. first/last name side by side at ≥768px) |

---

## Contact (`/contact`)

### Sections

1. **Eyebrow** — e.g. "GET IN TOUCH"
2. **H1** — "Contact Sandra"
3. **Short intro line**
4. **Contact cards** — email, Instagram, phone (consistent card style)
5. **Location and hours** — same card/grid alignment as contact methods
6. **Footer**

### User interaction

| Action | Result |
|--------|--------|
| Tap email | Opens mail client (`mailto:`) |
| Tap phone | Initiates call on mobile (`tel:`) |
| Tap Instagram | Opens profile in new tab (`rel="noopener noreferrer"`) |

---

## About (`/about`)

### Story progression

Who → Why → How → Materials → Invite

### Sections

1. **Meet** — large studio portrait + name + lead; primary commission CTA, secondary portfolio
2. **Artist statement** — large declarative headline + body; macro tree-ring image
3. **How a piece is made** — wide process photo + three large step titles (choose, compose, finish)
4. **Materials with a source** — woods still-life + named material notes (walnut, birch/maple, epoxy)
5. **Work with me** — commission invite with in-situ mosaic image; shop secondary

All imagery lives under `/images/about/` and is unique to this page (no shared process/studio reuse).

### User interaction

| Action | Result |
|--------|--------|
| Scroll | Read-only; no form on this page |
| Primary CTAs | Navigate to `/commission` |
| Secondary CTAs | Navigate to `/portfolio` (meet) or `/shop` (invite) |

### Responsive

| Breakpoint | Layout |
|------------|--------|
| Mobile | Sections stack; images full width; steps stack |
| Desktop (~900px+) | Meet / statement / woods / invite as 50/50; making steps in three columns |

---

## Privacy (`/privacy`) and Terms (`/terms`)

Legal pages for **Sandra Armstrong** (Alberta **PIPA**). Linked from footer legal links and from the sign-up and commission Terms + Privacy checkboxes. Cross-link each other and Contact.

---

## Sign in (`/sign-in`) and Sign up (`/sign-up`)

Shared auth for **admin** and **customer**. Also available via the **auth modal** (header Sign in).

### Sign in

1. Same header/footer as public pages (full page) or modal dialog
2. Form — email, password, remember me, submit
3. **Forgot your password?** → `/forgot-password` (or modal); email link opens `/reset-password?token=…`
4. Link/switch to Sign up

### Sign up (in MVP)

1. Form — first name, last name, email, password
2. **Terms + Privacy checkbox** (`acceptedTerms`) — required; links open `/terms` and `/privacy`
3. Submit creates customer account

### User interaction

| Action | Result |
|--------|--------|
| Submit valid admin credentials | Redirect to `/admin/dashboard` |
| Submit valid customer credentials | Redirect to prior page or `/account` |
| Submit invalid | Inline error |
| Password show/hide | Toggle icon (neutral color, not red) |
| Auth modal on mobile | Dialog body scrolls when content exceeds viewport |

---

## Account (`/account`, `/account/commissions`, `/account/orders`)

Customer account: profile + password at `/account`. Commission request history at `/account/commissions` (`GET /commissions/my`) and detail at `/account/commissions/[id]`. Shop order history at `/account/orders` (`GET /orders/my`) and detail at `/account/orders/[id]`. Header Account menu links Requests and Orders. Route guards: `src/proxy.ts` (decode-only UX redirect; APIs enforce JWT).

---

## Admin (CMS built)

JWT-protected. Admin header nav (`siteNav.ts`): **Dashboard** | **Listings** · **Works** | **Requests** · **Orders**. Account menu includes **Users** for all admins (staff create/edit is SUPER_ADMIN only).

| Route | Purpose |
|-------|---------|
| `/admin` | Redirects toward dashboard |
| `/admin/dashboard` | Admin dashboard |
| `/admin/listings` | Shop listings CMS |
| `/admin/works` | Portfolio works CMS |
| `/admin/artworks/new` | Create artwork |
| `/admin/artworks/[id]/edit` | Edit artwork |
| `/admin/commissions` | Commission requests inbox |
| `/admin/commissions/[id]` | Commission detail |
| `/admin/orders` | Shop orders |
| `/admin/orders/[id]` | Order detail |
| `/admin/users` | User management (customers for all admins; staff for SUPER_ADMIN) |
| `/admin/users/new` | Create staff user (SUPER_ADMIN) |
| `/admin/users/admin/[id]` | Admin user detail (SUPER_ADMIN) |
| `/admin/users/customer/[id]` | Customer user detail |
| `/admin/settings` | Studio settings (OpenRouter / Instagram) |
| `/admin/account` | Admin account settings |
| `/admin/login` | Redirect → `/sign-in` |

Public pages keep the customer header even when an admin is signed in.

---

## States to implement (public pages)

| Page | States |
|------|--------|
| Portfolio / Shop | Loading, empty (after filter), error |
| Artwork / shop detail | Loading, error (invalid ID) |
| Commission | Loading on submit, success, validation errors (per step) |
| Auth | Loading on submit, inline errors; modal scroll on short viewports |

---

## Later / not yet in UI

| Item | Status |
|------|--------|
| Lightbox / image zoom on detail | Later |
| Commissions portfolio filter | Later |

Shop and commission Stripe checkout are **live** when `STRIPE_SECRET_KEY` is set (stub only with `APP_PAYMENTS_ALLOW_STUB=true`). See [implementation-status.md](../../../../agents/implementation-status.md).

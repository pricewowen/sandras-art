# Site map

**Project:** Sandra Armstrong  
**Version:** 0.5  
**Status:** Sprint sync (2026-08-03)

Visual diagram: [`docs/design/site-map.svg`](../../../../docs/design/site-map.svg) (may lag behind this table; prefer this doc + `siteNav.ts`).

---

## Routes

| Route | Page |
|-------|------|
| `/` | Home |
| `/portfolio` | Portfolio gallery |
| `/portfolio/[id]` | Artwork detail |
| `/shop` | Shop gallery (available pieces) |
| `/shop/[id]` | Shop detail |
| `/shop/[id]/purchase` | Shop checkout form (`ShopPurchaseForm` + `checkoutArtwork`) |
| `/checkout/success` | Stripe Checkout return (success) |
| `/checkout/cancel` | Stripe Checkout return (cancel) |
| `/commission` | Multi-step commission form |
| `/about` | About |
| `/contact` | Contact |
| `/privacy` | Privacy Policy (Alberta PIPA; Sandra Armstrong) |
| `/terms` | Terms of Use |
| `/sign-in` | Shared sign-in (admin + customer); JWT `role` sets destination |
| `/sign-up` | Customer registration (Terms + Privacy checkbox) |
| `/forgot-password` | Request password reset email |
| `/reset-password` | Reset password with email token |
| `/verify-email` | Email verification landing |
| `/verify-pending` | Waiting for email verification |
| `/confirm-email-change` | Confirm email change token |
| `/order/access/[token]` | Guest shop order access |
| `/request/access/[token]` | Guest commission request access |
| `/account` | Customer account settings (profile + password) |
| `/account/commissions` | Customer commission request history |
| `/account/commissions/[id]` | Customer commission detail (+ pay offer when awaiting payment) |
| `/account/orders` | Customer shop order history |
| `/account/orders/[id]` | Customer order detail |
| `/account/settings` | Redirects to `/account` |
| `/admin` | Redirects toward admin dashboard |
| `/admin/login` | Redirect → `/sign-in` |
| `/admin/dashboard` | Admin dashboard |
| `/admin/account` | Admin account settings |
| `/admin/listings` | Shop listings CMS |
| `/admin/works` | Portfolio works CMS |
| `/admin/artworks/new` | Create artwork |
| `/admin/artworks/[id]/edit` | Edit artwork |
| `/admin/commissions` | Commission requests inbox |
| `/admin/commissions/[id]` | Commission detail |
| `/admin/orders` | Shop orders |
| `/admin/orders/[id]` | Order detail |
| `/admin/users` | Users (customers for ADMIN+; staff for SUPER_ADMIN) |
| `/admin/users/new` | Create staff user (SUPER_ADMIN) |
| `/admin/users/admin/[id]` | Admin user detail (SUPER_ADMIN) |
| `/admin/users/customer/[id]` | Customer user detail |
| `/admin/settings` | Studio settings (OpenRouter / Instagram) |

**Primary nav** (`siteNav.ts` `mainNavLinks`, left to right): Home · Commission · Shop · Portfolio · About · Contact  

**Header nav:** `Commission · Shop · Portfolio · About · Contact` (logo = Home)  

**Utility:** Sign in (auth modal). Customer Account menu → Requests · Orders · Account settings · Sign out. Admin desk on `/admin*`: `Dashboard · Listings · Works · Requests · Orders`; Account menu → Users · Studio settings · Account settings · Sign out (Back to dashboard when on public pages).

**Footer Explore:** Home · Commission · Shop · Portfolio · About · Contact · Sign in  

**Footer Legal:** Privacy Policy · Terms of Use  

**Admin header:** Dashboard | Listings · Works | Requests · Orders (Users in Account menu for all admins)

---

## User flows

### Browse portfolio

Home → Portfolio → filter (All / Wall Art / Tables) → click artwork card → Artwork detail

On detail, user can go **Back to Portfolio** or tap **Request Similar Piece** → Commission form.

### Browse shop

Home → Shop → click piece → Shop detail → **Purchase** → `/shop/[id]/purchase` → Stripe Checkout when `STRIPE_SECRET_KEY` set; logging stub message otherwise

### Request a commission

**Path A:** Home → Commission → multi-step form → Submit → success confirmation

**Path B:** Home → Portfolio → Artwork detail → Request Similar Piece → Commission → Submit → success

**Path C:** Portfolio (empty filter result) → message with link → Commission

### Learn about the artist

Home → About → read artist story, process steps, and materials

### Contact

Home → Contact → tap email (`mailto:`), phone (`tel:`), or Instagram (new tab)

### Auth (MVP)

- **Sign in:** header / footer → auth modal or `/sign-in` → JWT. **Admin** → `/admin/dashboard`. **Customer** → `/` (home). Account settings remain at `/account`.
- **Sign up:** modal or `/sign-up` → name, email, password, **acceptedTerms** (Terms + Privacy) → customer account.
- **Forgot password:** `/forgot-password` (or sign-in control) → email reset link → `/reset-password?token=…`.
- Auth modal body scrolls on mobile / short viewports.

### Account

`/account` — profile + password. `/account/commissions` (+ `[id]`) — commission request history/detail. `/account/orders` (+ `[id]`) — shop order history/detail. Guards: `src/proxy.ts` (decode-only UX redirect; APIs enforce JWT).

### Admin (CMS built)

`/sign-in` → admin → dashboard, listings/works CMS, artwork new/edit/delete, commission requests (offer / decline + AI helpers), orders, users (SUPER_ADMIN), Studio settings (`/admin/settings`). All `/admin/*` admin-only. Public pages keep customer nav when an admin is signed in.

---

## Portfolio categories

**MVP filters:** All · Wall Art · Tables

**Future:** Commissions category filter (listed in original site map; not in current UI)

---

## Commission form fields

Multi-step. Mapper packs extras into API-backed fields.

| Field | Required | Notes |
|-------|----------|--------|
| First name | Yes | |
| Last name | Yes | |
| Email | Yes | Guests: own row. Signed-in: hidden when on profile |
| Phone | No | Optional. Guests: own row. Signed-in: hidden when on profile |
| Fulfillment | Yes | Pickup or drop-off (Calgary) |
| Address | Conditional | Hidden on drop-off when profile has address line 1 |
| Type of piece | Yes | |
| Environment | Yes | Packed into description for API |
| Shape / dimensions | Yes | Packed into `dimensions` |
| Mounting | Yes | Packed into description for API |
| Timeline | Yes | |
| Budget range | Yes | Dual-thumb slider → `$min - $max` |
| Inspiration | No | → `stylePreferences` |
| Constraints | No | → `colorPreferences` (UI: Materials and colours) |
| Project description | Yes | Plus packed context |
| Reference photos | No | Uploaded after create |

After submit: loading state → success message (or inline errors on failure). Disable submit while sending.

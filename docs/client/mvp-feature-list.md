# MVP feature list

**For:** Erin and Sandra  
**Updated:** July 20, 2026  
**Project deadline:** July 31, 2026

What is in scope for the first live release of Sandra’s website. Items marked **later** or **cancelled** are not part of the live MVP cut.

---

## Public website

| Feature | In MVP? | Notes |
|---------|---------|--------|
| Home page (hero, commissions CTA, shop strip, Instagram section) | Yes | Draft copy and placeholder media until your final content arrives |
| About page (artist, process, materials, who Sandra works with, artist statement) | Yes | Final bio / statement from Sandra |
| Portfolio gallery + piece detail | Yes | Showcase only — **no prices** on portfolio cards |
| Shop gallery + piece detail + public prices | Yes | Available and sold pieces; sold shown greyscale |
| Commission request form | Yes | Saved in admin Requests; follow-up over email after accept/decline |
| Contact page (email, Instagram, optional phone) | Yes | Details in `contact.ts` are **placeholders** until you confirm |
| Site search (artwork + pages) | Yes | |
| Sign in / sign up (customers) | Yes | Sign-up requires agreeing to **Terms of Use + Privacy Policy** (checkbox); customer account home is basic for MVP |
| Mobile-friendly layout | Yes | |
| Brand colours, typography, logo | Yes | Interim direction until branding sign-off |
| Online card payment (Stripe) on shop pieces | **Stub / not live** | Backend uses `LoggingPaymentAdapter` only — no live Stripe charges until merchant account + real adapter |
| Customer reviews on public pages | **Cancelled** | Out of MVP — not scheduled for launch |
| Live Instagram API feed | Yes | Graph API when token set; each card links to that post. Missing token / API failure → error notice (Open Instagram + Contact), same pattern as offline shop strip |

---

## Admin (Sandra)

| Feature | In MVP? | Notes |
|---------|---------|--------|
| Sign in at `/sign-in` | Yes | Sandra = **Admin** (not Super admin) |
| Dashboard overview | Yes | |
| Manage shop listings (add / edit / delete, mark sold) | Yes | |
| Manage portfolio works (add / edit / delete) | Yes | |
| Commission Requests inbox (view, accept / decline) | Yes | Statuses: New → In Progress → Accepted / Closed; reply by email |
| Shop orders list | Yes | When payments are live; admin list works against order-service (payments still stub) |
| Upload artwork images | Yes | |
| AI helpers (draft descriptions, summarize requests, moderation assist) | **Planned — not built** | Documented only; `/admin/ai/**` is not implemented |
| Super-admin user management UI | Yes (team) | Super admin accounts exist for the team; day-to-day use is Admin |

---

## What Sandra can change herself vs what needs the team

| Sandra (admin panel) | Needs the development team |
|----------------------|----------------------------|
| Shop listings and portfolio pieces | Home / About / Contact wording and layout |
| Commission request status (accept / decline) | Branding or design system changes |
| Artwork photos and prices (shop) | Domain DNS (after you purchase the domain) |
| | Stripe live keys / production config |

More detail: [How the site is managed and how commissions are stored](custom-admin-and-commission-storage.md).

---

## Out of MVP (by design)

- Spreadsheet as the main place for commission requests  
- Squarespace / Wix / WordPress CMS  
- Prices on portfolio cards  
- Public customer reviews (**cancelled** for MVP — not “later stretch”)  
- Live Stripe card charges until merchant account + adapter are ready  
- Admin AI assistance until it is built  

---

## See also

- [Content deadlines](content-deadlines.md) — what we need from you and when  
- [Paying online](payments-overview.md)  
- [Open questions](open-questions.md)  
- Team site map: [`docs/design/mvp-site-map.md`](../design/mvp-site-map.md)

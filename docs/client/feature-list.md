# MVP feature list

**For:** Erin and Sandra  
**Updated:** August 2026  
**Status:** MVP feature set delivered and demonstrated to Sandra/Erin at client handover (August 2026).  
**Project deadline:** July 31, 2026

What is in scope for the first live release of Sandra’s website. Items marked **later** are not part of the live MVP cut.

---

## Public website

| Feature | In MVP? | Notes |
|---------|---------|--------|
| Home page (hero, commissions CTA, shop strip, Instagram section) | Yes | Draft copy and placeholder media until your final content arrives |
| About page (artist, process, materials, who Sandra works with, artist statement) | Yes | Final bio / statement from Sandra |
| Portfolio gallery + piece detail | Yes | Showcase only — **no prices** on portfolio cards |
| Shop gallery + piece detail + public prices | Yes | Available and sold pieces; sold shown greyscale |
| Commission request form | Yes | Saved in admin Requests; Terms + Privacy checkbox; follow-up over email after accept/decline |
| Contact page (email, Instagram, optional phone) | Yes | Details in `contact.ts` are **placeholders** until you confirm |
| Site search (artwork + pages) | Yes | |
| Sign in / sign up (customers) | Yes | Sign-up requires agreeing to **Terms of Use + Privacy Policy** (checkbox); customer account for profile, commissions, and orders |
| Mobile-friendly layout | Yes | |
| Brand colours, typography, logo | Yes | Interim direction until branding sign-off |
| Online card payment (Stripe) on shop pieces | Yes | Live card charges when Stripe merchant keys are configured; otherwise local/demo stub (no real charge) |
| Commission offer payment | Yes | Customer (or guest link) pays the full offer to start; same Stripe / stub rule |
| Live Instagram API feed | Yes | Graph API when token set in Studio settings; each card links to that post. Missing token / API failure → error notice (Open Instagram + Contact) |

---

## Admin (Sandra)

| Feature | In MVP? | Notes |
|---------|---------|--------|
| Sign in at `/sign-in` | Yes | Sandra = **Admin** (not Super admin) |
| Dashboard overview | Yes | |
| Manage shop listings (add / edit / delete, mark sold) | Yes | |
| Manage portfolio works (add / edit / delete) | Yes | |
| Commission Requests inbox (view, send offer / decline) | Yes | Statuses: New → Awaiting Payment → In Progress / Closed; customer pays full offer to start |
| Shop orders list | Yes | Admin list against order-service; new shop orders appear when Stripe checkout completes |
| Upload artwork images | Yes | |
| AI helpers (draft descriptions, summarize requests, draft replies) | Yes | Desk → artwork form Suggest; commission Summarize / Draft reply; OpenRouter key in Studio settings |
| Studio settings | Yes | OpenRouter API key, Instagram Graph token, Enable AI help on the desk |
| Super-admin user management UI | Yes (team) | Super admin accounts exist for the team; day-to-day use is Admin |

---

## What Sandra can change herself vs what needs the team

| Sandra (admin panel) | Needs the development team |
|----------------------|----------------------------|
| Shop listings and portfolio pieces | Home / About / Contact wording and layout |
| Commission request status (accept / decline) | Branding or design system changes |
| Artwork photos and prices (shop) | Domain DNS (after you purchase the domain) |
| Studio settings (AI key, Instagram token, AI on/off) | Stripe live keys / production config if not already set |

More detail: [How the site is managed and how commissions are stored](custom-admin-and-commission-storage.md).

---

## Out of MVP (by design)

- Spreadsheet as the main place for commission requests  
- Hosted website-builder CMS  
- Prices on portfolio cards  
- Partial commission deposits / progress invoices (customer pays **full offer** to start)  
- Public customer reviews / testimonials  

---

## See also

- [Content deadlines](content-deadlines.md) — what we need from you and when  
- [Paying online](payments-overview.md)  
- [Open questions](open-questions.md)  
- Team site map: [`docs/design/site-map.md`](../design/site-map.md)

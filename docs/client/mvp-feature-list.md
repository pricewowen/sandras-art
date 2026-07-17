# MVP feature list

**For:** Erin and Sandra  
**Updated:** July 17, 2026  
**Project deadline:** July 31, 2026

What is in scope for the first live release of Sandra’s website. Items marked **later** are planned after MVP or as stretch if time allows.

---

## Public website

| Feature | In MVP? | Notes |
|---------|---------|--------|
| Home page (hero, commissions CTA, shop strip, Instagram section) | Yes | Draft copy and placeholder media until your final content arrives |
| About page (artist, process, materials, who Sandra works with, artist statement) | Yes | Final bio / statement from Sandra |
| Portfolio gallery + piece detail | Yes | Showcase only — **no prices** on portfolio cards |
| Shop gallery + piece detail + public prices | Yes | Available and sold pieces; sold shown greyscale |
| Commission request form | Yes | Saved in admin Requests; follow-up over email after accept/decline |
| Contact page (email, Instagram, optional phone) | Yes | |
| Site search (artwork + pages) | Yes | |
| Sign in / sign up (customers) | Yes | Customer account home is basic for MVP |
| Mobile-friendly layout | Yes | |
| Brand colours, typography, logo | Yes | Interim direction until branding sign-off |
| Online card payment (Helcim) on shop pieces | Yes (target) | Needs Sandra’s Helcim merchant account before live charges |
| Customer reviews on public pages | Later | Sprint 5 stretch / post-MVP |
| Live Instagram API feed | Partial | Curated workshop images on home for now; footer Instagram link when URL is set |

---

## Admin (Sandra)

| Feature | In MVP? | Notes |
|---------|---------|--------|
| Sign in at `/sign-in` | Yes | Sandra = **Admin** (not Super admin) |
| Dashboard overview | Yes | |
| Manage shop listings (add / edit / delete, mark sold) | Yes | |
| Manage portfolio works (add / edit / delete) | Yes | |
| Commission Requests inbox (view, accept / decline) | Yes | Reply / further talk with the client by email |
| Shop orders list | Yes | When payments are live |
| Upload artwork images | Yes | |
| AI helpers (draft descriptions, summarize requests, moderation assist) | Yes (optional) | Admin only; can be turned off; customers never see it |
| Super-admin user management UI | Partial / later | Super admin accounts exist for the team; day-to-day use is Admin |

---

## What Sandra can change herself vs what needs the team

| Sandra (admin panel) | Needs the development team |
|----------------------|----------------------------|
| Shop listings and portfolio pieces | Home / About / Contact wording and layout |
| Commission request status (accept / decline) | Branding or design system changes |
| Artwork photos and prices (shop) | Domain DNS (after you purchase the domain) |
| | Helcim live keys / production config |

More detail: [How the site is managed and how commissions are stored](custom-admin-and-commission-storage.md).

---

## Out of MVP (by design)

- Spreadsheet as the main place for commission requests  
- Squarespace / Wix / WordPress CMS  
- Prices on portfolio cards  
- Public customer reviews at launch  
- Sandra creating other admin users from the everyday admin account  

---

## See also

- [Content deadlines](content-deadlines.md) — what we need from you and when  
- [Paying online](payments-overview.md)  
- [Open questions](open-questions.md)  
- Team site map: [`docs/design/mvp-site-map.md`](../design/mvp-site-map.md)

# MVP Site Map — Sandra's Art

**Project:** Sandra's Art  
**Author:** Anagha Roy  
**Version:** 0.1  
**Last updated:** 2026-07-02

**Diagram:** [mvp-site-map-diagram.svg](mvp-site-map-diagram.svg)

---

## Pages

### Home

Main landing page with links to:

- About
- Portfolio
- Shop
- Contact
- Commission Form

### About

Artist profile, background, and story.

### Portfolio

Main gallery with categories:

- Wall Art
- Tables
- Commissions

### Shop

Available pieces for purchase inquiry (separate from portfolio gallery).

### Commission Form

Lead capture page for custom artwork requests.

Fields:

- Name
- Email
- Type of piece
- Dimensions
- Style preferences
- Timeline
- Budget

### Contact

Simple page with:

- Email
- Instagram
- Optional phone number

---

## User flows

### Portfolio browsing

Home → Portfolio → Select category (Wall Art / Tables / Commissions) → Artwork details

### Commission request

**Path A:** Home → Commission Form → Fill form → Submit → Success message

**Path B:** Home → Portfolio → Commissions → Commission Form → Fill form → Submit → Success message

### About page

Home → About → Artist profile / background story

### Contact

Home → Contact → Instagram / Email

### Admin

`/sign-in` (shared JWT) → **admin** → `/admin/commissions`; **customer** → `/account`. Portfolio CMS in progress. Legacy `/admin/login` redirects to `/sign-in`.

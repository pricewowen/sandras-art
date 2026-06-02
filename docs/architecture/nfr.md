# Non-Functional Requirements (NFR) — Sandra's Art

**Project:** Capstone Project - Sandra's Art (PROJ-3)
**Author:** Shiyun Li
**PROJ:** PROJ-33
**Version:** 1.0 — draft
**Last updated:** 2026-05-29

> **Note:** Items marked **TBD** are pending Erin's replies to discovery questions (PROJ-6). This document will be updated once PROJ-11 compile doc is ready.

---

## 1. Performance

| Requirement | Target | Source |
|---|---|---|
| API response time (p95) | < 500ms | RFP — general usability |
| Page load time (initial) | < 3s on mobile (4G) | RFP — Mobile-First Design (#6) |
| Image load time | < 2s per image | RFP — Fast-loading imagery (#6) |
| Max image upload size | 10MB | Internal — Azure Blob constraint |
| Lighthouse performance score | ≥ 80 | RFP — Mobile-First Design (#6) |
| Uptime | ≥ 99.5% | TBD — pending Erin's reply |

---

## 2. Mobile & Responsive Design

Derived from RFP Section 6 — Mobile-First Design (Critical).

- Site must be fully functional and visually correct on mobile devices (iOS Safari, Android Chrome)
- Layout must adapt to screen widths from 375px (iPhone SE) upward
- Touch targets must be at least 44×44px
- Images must use responsive sizing (`srcset` or Next.js `<Image />`) to avoid oversized downloads on small screens
- Navigation must be usable on mobile without horizontal scrolling
- Commission form must be fully submittable on mobile

---

## 3. SEO

Derived from RFP Section 1 — Search Visibility (Critical).

| Requirement | Detail |
|---|---|
| Target keywords | "custom wood wall art Calgary", "wood mosaic art", "handcrafted wall art Alberta" |
| Page titles | Unique, descriptive `<title>` tags on every page |
| Meta descriptions | Present on all public pages |
| Heading structure | Correct `h1` → `h2` → `h3` hierarchy on each page |
| Image alt text | Required on all artwork images |
| Sitemap | `sitemap.xml` generated and submitted to Google |
| Robots | `robots.txt` present, no public pages blocked |
| Google Business Profile | To be set up (RFP #1) — **TBD: Erin to confirm Sandra's address for listing** |
| Structured data | Optional — `LocalBusiness` schema if time permits |

---

## 4. Accessibility

| Requirement | Standard | Status |
|---|---|---|
| Colour contrast ratio | WCAG AA (4.5:1 for text) | To be verified in design phase |
| Keyboard navigation | All interactive elements reachable via keyboard | Required |
| Screen reader support | Semantic HTML, ARIA labels where needed | Required |
| Form labels | All form inputs must have associated `<label>` elements | Required |
| Focus indicators | Visible focus ring on all interactive elements | Required |
| Alt text on images | All artwork images must have descriptive alt text | Required |

> **TBD:** Erin has not confirmed whether Sandra has specific accessibility requirements beyond standard WCAG AA. Will update after PROJ-11.

---

## 5. Security

| Requirement | Detail |
|---|---|
| HTTPS | Required in production (Azure handles TLS) |
| Auth | JWT — stateless, 24h expiry (see `docs/architecture/adr-auth.md`) |
| CORS | Allow frontend origin only — no wildcard |
| Input validation | All form fields validated server-side (Spring `@Valid`) |
| File upload restriction | Images only (JPG, PNG); enforced server-side |
| Commission rate limiting | 5 requests / IP / hour to prevent spam |
| Secrets management | All credentials in environment variables, never hardcoded |

---

## 6. Scalability & Constraints

| Requirement | Detail |
|---|---|
| Expected traffic | Low — local artist, word-of-mouth audience initially |
| Concurrent users | TBD — **pending Erin's reply on expected visitor volume** |
| Admin users | 1 (Sandra only) — no multi-user requirement at MVP |
| Content volume | < 100 artwork images at launch |
| Azure tier | TBD — **pending Nikitha's cloud plan (PROJ-50)** |

---

## 7. Browser Support

| Browser | Version |
|---|---|
| Chrome | Latest 2 versions |
| Safari | Latest 2 versions (critical — primary mobile browser) |
| Firefox | Latest 2 versions |
| Edge | Latest 2 versions |
| IE | Not supported |

---

## 8. Open Items (TBD — pending Erin's replies)

| Item | Waiting on | PROJ |
|---|---|---|
| Sandra's exact business address (for Google Business Profile) | Erin | PROJ-6 |
| Expected monthly visitor volume | Erin | PROJ-6 |
| Specific accessibility requirements beyond WCAG AA | Erin | PROJ-6 |
| Uptime SLA expectation | Erin | PROJ-6 |
| Whether testimonials section is needed at launch | Erin | PROJ-7 |

---

*Document version: 1.0 draft · Author: Shiyun Li · PROJ-33*
*Will be updated after PROJ-11 (Kickoff, syncs, and risk log) compile doc is ready.*


---

## 9. Azure Infrastructure (Nikitha — AZURE Resource Plan)

| Item | Detail |
|---|---|
| Primary region | Canada Central (lowest latency for Calgary, PIPEDA compliant) |
| Fallback region | Canada East |
| Environments | dev (`sandras-art-dev-rg`) · staging (`sandras-art-staging-rg`) · prod (`sandras-art-prod-rg`) |
| Naming convention | `<project>-<environment>-<resource>` |
| Secrets management | Azure Key Vault — JWT_SECRET, DB connection string, SendGrid API key |
| Access control | Azure RBAC — Owner (instructor), Contributor (all 5 members), Reader (Sandra, optional) |
| Cost management | College App Service Plans for dev/staging; cost alerts configured |

**Resource tags applied to all resources:**

| Tag | Value |
|---|---|
| project | sandras-art |
| environment | dev / staging / prod |
| team | JASON (capstone-group-5) |

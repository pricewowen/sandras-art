# Non-Functional Requirements (NFR) — Sandra's Art

**Project:** Capstone Project - Sandra's Art (PROJ-3)  
**Author:** Shiyun Li  
**PROJ:** PROJ-34  
**Version:** 1.1  
**Last updated:** 2026-07-20

Non-functional requirements for the MVP, derived from the RFP and team architecture planning.

---

## 1. Performance

| Requirement | Target | Source |
|---|---|---|
| API response time (p95) | < 500ms | RFP — general usability |
| Page load time (initial) | < 3s on mobile (4G) | RFP — Mobile-First Design (#6) |
| Image load time | < 2s per image | RFP — Fast-loading imagery (#6) |
| Max image upload size | 10MB | Internal — Azure Blob constraint |
| Lighthouse performance score | ≥ 80 | RFP — Mobile-First Design (#6) |
| Uptime | ≥ 99.5% | RFP — production reliability target |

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
| Google Business Profile | Set up for Sandra's Art, Calgary AB (Sprint 4) |
| Structured data | Optional — `LocalBusiness` schema if time permits |

---

## 4. Accessibility

| Requirement | Standard | Status |
|---|---|---|
| Colour contrast ratio | WCAG AA (4.5:1 for text) | Required — verify in design QA |
| Keyboard navigation | All interactive elements reachable via keyboard | Required |
| Screen reader support | Semantic HTML, ARIA labels where needed | Required |
| Form labels | All form inputs must have associated `<label>` elements | Required |
| Focus indicators | Visible focus ring on all interactive elements | Required |
| Alt text on images | All artwork images must have descriptive alt text | Required |

MVP targets **WCAG 2.1 Level AA** unless the client requests additional requirements during handover.

---

## 5. Security

| Requirement | Detail |
|---|---|
| HTTPS | Required in production (Azure handles TLS) |
| Auth | JWT — stateless, 24h expiry (see [adr-auth.md](adr-auth.md)) |
| CORS | Allow frontend origin only — configured on **API gateway** (not per-service in MVP) |
| Input validation | All form fields validated server-side (Spring `@Valid`) |
| File upload restriction | Images only (JPG, PNG); enforced server-side |
| Commission rate limiting | 5 requests / IP / hour to prevent spam |
| Secrets management | All credentials in environment variables, never hardcoded |

---

## 5b. Privacy & legal UX

| Requirement | Detail |
|---|---|
| Privacy law | Public Privacy Policy framed under **Alberta PIPA** (Personal Information Protection Act), with Canada Central hosting for PIPEDA alignment |
| Legal identity | Site legal pages use **Sandra Armstrong** (individual artist naming — not a separate trade-name entity on `/privacy` and `/terms`) |
| Sign-up consent | Terms of Use + Privacy Policy checkbox (`acceptedTerms`) required in the UI before register; client-validated only |
| Contact placeholders | Public contact details in `apps/frontend/src/lib/data/contact.ts` are placeholders until the client confirms |

---

## 6. Scalability & Constraints

| Requirement | Detail |
|---|---|
| Expected traffic | Low — local artist, word-of-mouth audience initially |
| Concurrent users | Low (< 50 concurrent) — portfolio and commission site |
| Admin users | Admin + super-admin roles supported; day-to-day operator is Sandra (`ADMIN`) |
| Content volume | < 100 artwork images at launch |
| Azure tier | See [azure-resource-plan.md](../devops/azure-resource-plan.md) — Basic B1 (dev/staging), Standard S1 (prod) |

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

## 8. Azure Infrastructure

| Item | Detail |
|---|---|
| Primary region | Canada Central (lowest latency for Calgary, PIPEDA compliant) |
| Fallback region | Canada East |
| Environments | dev (`sandras-art-dev-rg`) · staging (`sandras-art-staging-rg`) · prod (`sandras-art-prod-rg`) |
| Naming convention | `<project>-<environment>-<resource>` |
| Secrets management | Azure Key Vault — JWT_SECRET, DB connection strings, Gmail SMTP credentials (SendGrid not primary) |
| Access control | Azure RBAC — Owner (instructor), Contributor (all 5 members), Reader (Sandra, optional) |
| Cost management | College App Service Plans for dev/staging; cost alerts configured |

**Resource tags applied to all resources:**

| Tag | Value |
|---|---|
| project | sandras-art |
| environment | dev / staging / prod |
| team | JASON (capstone-group-5) |

---

*Document version: 1.1 · Author: Shiyun Li · PROJ-34 · Updated 2026-07-20*

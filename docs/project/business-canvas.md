# Business Canvas — Sandra's Art

From business idea to product backlog and sprint planning.

**Visual canvas (PNG):** [business-canvas.png](business-canvas.png) — one-page grid layout (course-style). Regenerate: `python tools/generate_business_canvas_image.py` from repo root.

---

## Problem statement

Sandra Armstrong is an independent Calgary artist who creates handcrafted **wood mosaic** work—wall panels, tabletops, and custom installations from natural wood cross-sections. She has **no formal online presence** (no website, no active social media). Her work is discovered mainly through **word-of-mouth and in-person exposure**.

**Impact:** She cannot reliably showcase her portfolio, reach new audiences, establish credibility online, or generate **consistent** commission inquiries.

*What problem are we solving, for whom, and why does it matter?* For Sandra and potential buyers who cannot find, evaluate, or request her work online when they are not already in her network.

---

## Solution statement

A **professional, mobile-first digital presence** for Sandra's Art that showcases her craftsmanship, improves discoverability (including local search), and enables structured customer inquiries and commissions—without replacing the personal, craft-focused relationship she has with clients today.

*Responds to the problem by making her work easier to find, trust, and inquire about—not by listing every technical feature.*

---

## End users

**Primary:** Art buyers, homeowners, and commission clients. **Secondary:** Sandra as the sole administrator.

**Buyers and commissioners need:** portfolio browsing by category (wall art, tables, commissions), project details (materials, dimensions), mobile-friendly viewing, and a clear commission request path.

**Sandra needs:** a simple way to present work professionally, receive organized inquiries, and update listings without coding (approach TBD with Erin: CMS vs custom admin).

---

## Other stakeholders

- **Sandra Armstrong** — client and content owner  
- **Erin Gates** — client liaison; scope, approvals, feedback  
- **Capstone team (five members)** — design, build, document, deploy  
- **Instructor** — reviews, milestones, CapCon  
- **Future channels** — Google search visitors, Google Business Profile, Instagram audience  

Stakeholder input (especially Erin) shapes scope, branding, and what belongs in MVP vs later releases.

---

## Competitive analysis

Compared with **word-of-mouth only**, **Instagram-only presence**, **Etsy or generic marketplaces**, and **template sites (Squarespace, Wix, WordPress)**:

- Existing options offer speed or reach but weak **local Calgary positioning**, **custom commission workflows**, and **craft-specific storytelling** for wood mosaic work  
- Large platforms optimize for volume, not one-of-a-kind installations  
- Generic artist templates rarely highlight process, materials, and functional art (tables, wall panels) together  

**Gap we address:** A focused site that is searchable, credible, and commission-ready for Sandra's niche—not a disposable gallery theme.

---

## Differentiators

- Portfolio built around **wood mosaic craftsmanship** (materials, process, installations)  
- **Structured commission intake** (contact, piece type, dimensions, style, timeline, optional budget—per client requirements)  
- **Local discoverability** (SEO, Google Business Profile—planned in MVP scope)  
- **Mobile-first** presentation and fast-loading imagery  
- **Trust signals:** About page, artist statement, professional photography, testimonials when available  
- **Tailored experience** for Sandra's service mix: custom commissions, ready-made pieces, functional art  

---

## Elevator pitch

*"Sandra's Art gives a Calgary wood mosaic artist a professional online home—so buyers can discover her work, trust her craft, and request commissions in one place instead of relying on word-of-mouth alone."*

---

## Assumptions

- Demand exists for custom wood art and commissions in Sandra's market (Calgary / surrounding)  
- Sandra or Erin can provide photos, descriptions, and branding direction for launch content  
- A **custom capstone build** is acceptable vs off-the-shelf CMS only (to be confirmed with Erin during discovery)  
- Commission requests can be captured in the application for MVP (storage approach per discovery)  
- Single admin user (Sandra) is sufficient for v1  
- Team can deliver within semester milestones using Azure student resources  

*Validate through Erin/Sandra replies, prototype review, and scope sign-off.*

---

## Constraints

- **Time:** fixed capstone semester; Sprint 1 is foundation/discovery, not full product delivery  
- **Budget:** student project; minimal tooling spend  
- **Team size:** five members with divided roles  
- **Client availability:** Erin/Sandra response time affects scope and content  
- **Competition:** established social and marketplace habits; Sandra must differentiate on craft and local presence  
- **Course stack:** Next.js, Spring Boot, PostgreSQL, Azure (not arbitrary technology choices)  
- **Scope breadth:** SEO, social setup, branding, and training span multiple phases—prioritize MVP slice first  

---

## Technical skills

Web and API development, database design (PostgreSQL, Flyway), security (admin auth), testing, Docker local dev, CI (GitHub Actions), and Azure deployment planning.

| Area | Tools / focus |
|------|----------------|
| Frontend | Next.js, TypeScript, Tailwind |
| Backend | Java 21, Spring Boot, REST |
| Data | ERD, schema, migrations |
| Architecture | C4, API contracts, ADRs |
| DevOps | Monorepo, `docker compose`, Azure |

---

## Professional skills

- **Client communication** — liaison with Erin; clear emails and scope documents  
- **UX and content** — prototypes Sandra/Erin can react to; accessible, mobile-friendly design  
- **Content coordination** — photography, categories, artist statement (client-supplied)  
- **Support mindset** — handoff documentation and training so Sandra can maintain the site  
- **Industry awareness** — art sales, commissions, and local small-business discovery (not enterprise rental/marketplace patterns)  

---

## Business skills

- **Strategic planning** — MVP in/out, phased delivery vs full client scope  
- **Prioritization** — Business Canvas → backlog → sprint goals  
- **Stakeholder management** — approvals, mockup review, risk log  
- **Documentation** — repo docs under `docs/` for team and instructor review  
- **Networking** — client relationship via Erin and clear scope communication  

---

## Milestones (8-week plan)

Broad delivery plan for the capstone. **Weeks 1–2** match the current foundation sprint; weeks 3–8 are the planned build, integration, and release phases.

| Week | Dates (approx.) | Focus | Key outcomes |
|------|-----------------|-------|----------------|
| **1** | May 22–28 | Discovery & setup | Kickoff, business canvas, site map, low-fi prototypes, ERD, monorepo and local Postgres, Spring service scaffold |
| **2** | May 29–Jun 4 | Design validation & architecture | High-fi prototypes, Erin mockup review, MVP scope sign-off, API contract draft, C4, CI/Azure planning, Sprint 1 retro |
| **3** | Jun 5–11 | Core build — portfolio | Portfolio API and gallery UI wired to backend; artwork detail page; seed content |
| **4** | Jun 12–18 | Core build — commissions | Commission form end-to-end (frontend → API → database); About and Contact pages |
| **5** | Jun 19–25 | Admin & media | Admin login and inquiry list; artwork CRUD; Azure Blob for images; mobile polish |
| **6** | Jun 26–Jul 2 | Integration & quality | Full visitor flows tested; error handling; basic SEO (meta, structure); staging deploy |
| **7** | Jul 3–9 | Deploy & client content | Production/staging on Azure; Sandra’s photos and copy loaded; Google Business Profile setup guidance |
| **8** | Jul 10–16 | Handoff & demo | Client training doc; final fixes; demo and project close |

---

## Product backlog

**Flow:** Business Canvas → user stories → product backlog → sprint planning.

Items are ordered by **sprint** (1, then 2+). Status reflects planning as of the foundation phase.

| ID | Sprint | Role | I want to… | So that… | Priority | Status |
|----|--------|------|------------|----------|----------|--------|
| 1 | 1 | Designer | Complete site map and low-fi prototypes for MVP pages | Flows match client requirements before high-fi/build | High | In progress |
| 2 | 1 | Developer | Run frontend and artwork-service locally with Postgres | The team can develop and test together | High | In progress |
| 3 | 1 | Architect | Publish C4, ERD, and API contract draft | Build work aligns on one design | High | In progress |
| 4 | 1 | PM | Document scope and track Erin/Sandra discovery | We build the right MVP | High | In progress |
| 5 | 2+ | Visitor | Browse portfolio by category (wall art, tables, commissions) | I can find work that fits my interest | High | Planned |
| 6 | 2+ | Commission client | Submit a structured commission request (contact, type, size, style, timeline, budget) | Sandra receives enough detail to respond | High | Planned |
| 7 | 2+ | Visitor | View artwork details (images, materials, dimensions) | I can judge quality and fit before inquiring | High | Planned |
| 8 | 2+ | Visitor | Use the site easily on mobile | I can discover art on my phone | High | Planned |
| 9 | 2+ | Sandra | Update artwork and view inquiries through admin | I can manage the business without a developer | High | Planned |

**User story format:** *As a [role], I want [feature], so that [benefit].*

---

## Note

This canvas is a living document and will be updated in the future as client discovery, MVP scope sign-off, and later delivery phases add confirmed details.

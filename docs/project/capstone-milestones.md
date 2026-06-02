# Capstone Milestones — Sandra's Art

**Team:** JASON  
**Instructor:** Mehdi Shokrani  
**Course Duration:** May 4, 2026 – August 14, 2026  
**Project:** Digital presence for Sandra Armstrong — handcrafted wood mosaic artist (Calgary)

> This document provides a lightweight internal outline of capstone phases and sprints for the team and instructor.  
> See `docs/project/` for detailed task specs and `mvp-api-contract.md` for API documentation.

---

## Project Goal

Establish a professional, visually compelling digital presence that showcases Sandra's craftsmanship, improves discoverability, and enables customer inquiries and commissions — replacing word-of-mouth as the primary discovery channel.

---

## Phase Overview

| Phase | Period | Focus |
|---|---|---|
| **Phase 1 — Discovery** | May 4 – May 30 | Architecture, planning, contracts, infrastructure setup |
| **Phase 2 — Core Build** | Jun 1 – Jun 27 | Backend API, frontend UI, database, image storage |
| **Phase 3 — Integration** | Jun 29 – Jul 25 | Feature completion, admin panel, SEO, social media |
| **Phase 4 — Polish & Deploy** | Jul 27 – Aug 14 | Testing, deployment, documentation, final delivery |

---

## Phase 1 — Discovery & Foundation
**May 4 – May 30, 2026**

Goal: Define architecture, establish team norms, set up infrastructure, and produce all planning documents before a single line of product code is written.

### Sprint 1 · May 22 – Jun 5

**Architecture & Planning (PROJ-3)**

| Task | Owner | Deliverable |
|---|---|---|
| C4 diagram — microservices on Azure | Shiyun | `docs/architecture/c4-diagram.png` |
| Draft MVP REST API contracts | Shiyun | `docs/api/mvp-api-contract.md` + Postman Collection |
| Plan admin authentication (ADR) | Shiyun | Auth ADR in API contract |
| Document MVP non-functional requirements | Shiyun | NFR section in API contract |
| Internal capstone milestone outline | Shiyun | `docs/project/capstone-milestones.md` |
| Draft ERD for MVP database | Jasmeen | `docs/db/erd-v1.png` |
| Plan image storage on Azure Blob | Nikitha | Blob storage plan doc |

**Foundation: Monorepo, CI & Azure (PROJ-5)**

| Task | Owner | Deliverable |
|---|---|---|
| Initial GitHub repository setup | Team | Monorepo with `apps/` structure |
| Add CI workflows (frontend + services) | Nikitha | GitHub Actions pipelines |
| Document planned Azure services for MVP | Nikitha | Azure services doc |
| Create dev Blob container for images | Nikitha | Dev Blob container live |
| Integrate monorepo scaffolds on develop | Nikitha | Unified develop branch |

**Foundation: Database & Spring Services (PROJ-4)**

| Task | Owner | Deliverable |
|---|---|---|
| Docker Compose Postgres for local dev | Jasmeen | `docker-compose.yml` |
| Define MVP database schema (v0.1) | Jasmeen | Flyway migration scripts |
| Scaffold Spring Boot service (`artwork-service`) | Owen / Shiyun | Running Spring Boot app |
| Layered packages, CORS, springdoc setup | Shiyun | Package structure + Swagger UI |
| Add dev health endpoint + Postman | Shiyun | `GET /api/v1/health` documented |
| Seed sample data for local development | Shiyun | Seed SQL / data loader |

**Milestone check — end of Sprint 1 (Jun 5):**
- [ ] All planning documents complete and reviewed by team
- [ ] Local dev environment runs end-to-end (Docker + Spring Boot + Next.js)
- [ ] CI pipeline passing on `develop`
- [ ] Azure Blob dev container live

---

## Phase 2 — Core Build
**June 1 – June 27, 2026**

Goal: Implement all MVP features — artwork CRUD, commission form, admin auth, image upload, and portfolio frontend.

### Sprint 2 · Jun 5 – Jun 19

**Backend — Artwork API**

| Task | Owner | Deliverable |
|---|---|---|
| `GET /api/v1/artworks` — list with filter + pagination | Shiyun / Owen | Endpoint live + tested |
| `GET /api/v1/artworks/:id` — single artwork | Shiyun / Owen | Endpoint live + tested |
| `POST /api/v1/artworks` — upload with Blob integration | Shiyun / Owen | Image upload to Azure Blob |
| `PUT /api/v1/artworks/:id` — update artwork | Shiyun / Owen | Endpoint live + tested |
| `DELETE /api/v1/artworks/:id` — delete + Blob cleanup | Shiyun / Owen | Endpoint live + tested |

**Backend — Auth & Commissions**

| Task | Owner | Deliverable |
|---|---|---|
| `POST /api/v1/auth/login` — JWT auth | Shiyun / Owen | Admin login working |
| JWT middleware for protected routes | Shiyun / Owen | Auth guard on admin endpoints |
| `POST /api/v1/commissions` — form submit + email | Shiyun / Owen | Commission saved + Sandra notified |
| `GET /api/v1/commissions` — admin view | Shiyun / Owen | Admin commission list |

**Frontend — Scaffold & Portfolio**

| Task | Owner | Deliverable |
|---|---|---|
| Next.js project scaffold + routing | Anagha | App running locally |
| Portfolio page — artwork grid with category filter | Anagha | Gallery page |
| Artwork detail page | Anagha | Individual artwork view |
| Commission request form UI | Anagha | Form connected to API |

**Milestone check — end of Sprint 2 (Jun 19):**
- [ ] All MVP API endpoints implemented and Postman-tested
- [ ] Frontend portfolio and commission form connected to backend
- [ ] Admin login working end-to-end

### Sprint 3 · Jun 19 – Jul 3 *(overlaps Phase 3)*

**Admin Panel & Content Management**

| Task | Owner | Deliverable |
|---|---|---|
| Admin dashboard — artwork upload UI | Anagha / Owen | Admin can upload artwork |
| Admin dashboard — artwork edit / delete UI | Anagha / Owen | Admin CRUD working in UI |
| Admin commission inbox | Anagha | Commission list in admin panel |

---

## Phase 3 — Integration & Content
**June 29 – July 25, 2026**

Goal: Complete all RFP requirements — About page, trust signals, SEO, branding, social media, and mobile polish.

### Sprint 4 · Jul 3 – Jul 17

**RFP Feature Completion**

| Task | Owner | RFP Requirement |
|---|---|---|
| About / Artist profile page | Anagha | Trust Signals (#5) |
| Artist statement section | Anagha | Trust Signals (#5) |
| Testimonials section (if available) | Anagha | Trust Signals (#5) |
| Mobile-first responsive polish | Anagha | Mobile-First Design (#6) |
| Fast-loading image optimisation | Nikitha / Anagha | Mobile-First Design (#6) |
| SEO meta tags + search-optimised structure | Anagha / Owen | Search Visibility (#1) |
| Google Business Profile setup | Owen | Search Visibility (#1) |

### Sprint 5 · Jul 17 – Jul 25

**Social Media & Branding**

| Task | Owner | RFP Requirement |
|---|---|---|
| Instagram account setup + initial branding | Anagha | Social Media Integration (#8) |
| Website ↔ Instagram integration | Anagha | Social Media Integration (#8) |
| Logo / wordmark finalisation | Anagha | Branding & Visual Identity (#9) |
| Consistent colour palette applied site-wide | Anagha | Branding & Visual Identity (#9) |

**Milestone check — end of Phase 3 (Jul 25):**
- [ ] All RFP requirements addressed
- [ ] Mobile experience verified on real devices
- [ ] SEO structure reviewed
- [ ] Social media accounts live

---

## Phase 4 — Polish & Deploy
**July 27 – August 14, 2026**

Goal: Production deployment on Azure, final QA, client handover, and course deliverables.

### Sprint 6 · Jul 27 – Aug 7

**Production Deployment**

| Task | Owner | Deliverable |
|---|---|---|
| Production Azure environment setup | Nikitha / Jasmeen | App live on Azure |
| Production PostgreSQL provisioning | Jasmeen | DB migrated to production |
| Production Blob container + CDN | Nikitha | Images served via CDN |
| Environment variables + secrets management | Owen | `.env` documentation |
| End-to-end QA on production | Full team | QA sign-off checklist |

### Sprint 7 · Aug 7 – Aug 14

**Final Delivery**

| Task | Owner | Deliverable |
|---|---|---|
| Client training / handover documentation | Owen | Admin guide for Sandra |
| Final Postman Collection export | Shiyun | Updated collection in repo |
| README and docs finalised | Owen / Shiyun | Repo docs complete |
| Course presentation preparation | Full team | Slide deck |
| Final demo + submission | Full team | Aug 14 deadline |

**Milestone check — final (Aug 14):**
- [ ] Website live and publicly accessible
- [ ] Sandra can log in and manage artwork independently
- [ ] All course deliverables submitted
- [ ] Presentation delivered

---

## RFP Requirements Traceability

| RFP Requirement | Phase | Primary Owner |
|---|---|---|
| Search Visibility & SEO | Phase 3 | Anagha / Owen |
| Portfolio (artwork gallery) | Phase 2 | Anagha / Shiyun |
| Service Clarity (commissions info) | Phase 2 | Anagha |
| Lead Capture (commission form) | Phase 2 | Anagha / Shiyun |
| Trust Signals (About, testimonials) | Phase 3 | Anagha |
| Mobile-First Design | Phase 3 | Anagha |
| Admin Capability (artwork CRUD) | Phase 2–3 | Owen / Shiyun |
| Social Media Integration | Phase 3 | Anagha |
| Branding & Visual Identity | Phase 3 | Anagha |
| Deployment & Documentation | Phase 4 | Nikitha / Jasmeen / Owen |

---

## Acceptance Criteria (PROJ-34)

- [x] `docs/project/capstone-milestones.md` in repo
- [x] Covers foundation sprint and next 1–2 build phases at high level
- [ ] Linked from README or Meeting-Notes
- [ ] Team reviewed in sprint sync

---

*Last updated: 2026-05-22 · Author: Shiyun Li · PROJ-34*

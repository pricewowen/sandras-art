# Capstone Milestones — Sandra's Art

**Team:** JASON  
**Instructor:** Mehdi Shokrani  
**Course Duration:** May 4, 2026 – August 14, 2026  
**Project:** Digital presence for Sandra Armstrong — handcrafted wood mosaic artist (Calgary)

> This document provides a lightweight internal outline of capstone phases and sprints for the team and instructor.  
> See `docs/project/` for detailed task specs and `mvp-api-contract.md` for API documentation.

**Jira sprint calendar (source of truth for task dates):** four **2-week** sprints, each starting when the prior sprint ends:

| Sprint | Dates |
|--------|-------|
| Sprint 1 | May 22 – Jun 5, 2026 |
| Sprint 2 | Jun 5 – Jun 19, 2026 |
| Sprint 3 | Jun 19 – Jul 3, 2026 |
| Sprint 4 *(final)* | Jul 3 – Jul 17, 2026 |

**Course submission deadline:** Aug 14, 2026 *(after Sprint 4 — presentation and final deliverables)*.

---

## Project Goal

Establish a professional, visually compelling digital presence that showcases Sandra's craftsmanship, improves discoverability, and enables customer inquiries and commissions — replacing word-of-mouth as the primary discovery channel.

---

## Phase Overview

| Phase | Period | Focus |
|---|---|---|
| **Phase 1 — Discovery** | May 22 – Jun 5 | Architecture, planning, contracts, infrastructure setup *(Sprint 1)* |
| **Phase 2 — Core Build** | Jun 5 – Jun 19 | Backend API, frontend UI, database, image storage *(Sprint 2)* |
| **Phase 3 — Integration** | Jun 19 – Jul 17 | Admin panel, RFP features, SEO, social, branding *(Sprints 3–4)* |
| **Phase 4 — Polish & Deploy** | Jul 3 – Aug 14 | Production deployment, QA, handover, course deliverables *(Sprint 4 + post-sprint to Aug 14)* |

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
| Layered packages, gateway CORS, springdoc setup | Shiyun | Package structure + Swagger UI per service |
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

### Sprint 2 · Jun 5 – Jun 19 *(PROJ-57 – PROJ-85)*

**Backend — Artwork API**

| Task | PROJ | Owner | Deliverable |
|---|---|---|---|
| `GET /api/v1/artworks` — list with filter + pagination | PROJ-67, 61 | Shiyun / Anagha | Endpoint live + portfolio wired |
| `GET /api/v1/artworks/:id` — single artwork | PROJ-68, 62 | Shiyun / Anagha | Endpoint + detail page |
| `POST /api/v1/artworks` — upload with Blob | PROJ-68 | Owen | Image upload to Azure Blob |
| `PUT` / `DELETE /api/v1/artworks/:id` | PROJ-69 | Owen | Admin CRUD APIs |

**Backend — Auth & Commissions**

| Task | PROJ | Owner | Deliverable |
|---|---|---|---|
| `POST /api/v1/auth/login` — JWT auth | PROJ-66, 84–85 | Shiyun | Admin login working |
| Scaffold commission-service | PROJ-72, 74 | Shiyun / Jasmeen | POST + GET commissions |
| `POST /api/v1/commissions` — form submit | PROJ-62, 73 | Anagha / Shiyun | Commission persisted |
| Admin commission list (read-only, status badges) | PROJ-63 | Anagha | Admin list view |
| Admin notification on new request *(stub OK in S2; full in S3 PROJ-96)* | PROJ-71 | Shiyun | Sandra notified on submit |

**Frontend & content**

| Task | PROJ | Owner | Deliverable |
|---|---|---|---|
| Portfolio + Request a Commission CTA | PROJ-59 | Anagha | Gallery page |
| Artwork detail page | PROJ-60 | Anagha | Individual artwork view |
| Commission form (all wireframe + RFP fields) | PROJ-61 | Anagha | Form connected to API |
| Commission page service clarity | PROJ-64 | Anagha | RFP §3 copy above form |
| Admin sign-in | PROJ-62 | Anagha | JWT login UI |

**DevOps & quality**

| Task | PROJ | Owner | Deliverable |
|---|---|---|---|
| Azure dev deploy | PROJ-78, 82 | Nikitha | Dev URL live |
| Postman / contract Sprint 2 | PROJ-70 | Owen | Collection updated |
| Integration tests | PROJ-73 | Jasmeen | API tests in CI |

**Milestone check — end of Sprint 2 (Jun 19):**
- [ ] All MVP API endpoints implemented and Postman-tested (PROJ-70)
- [ ] Frontend portfolio, detail, commission form, service clarity wired (PROJ-60–61, 63)
- [ ] Admin login + read-only commission list (PROJ-62, 63)

### Sprint 3 · Jun 19 – Jul 3 *(PROJ-86 – PROJ-117)*

**Admin Panel & Content Management**

| Task | PROJ | Owner | Deliverable |
|---|---|---|---|
| Admin dashboard + Manage Portfolio list | PROJ-88 | Anagha | Filter, +Add, edit/delete per wireframe |
| Add Piece / edit / delete artwork UI | PROJ-90–91 | Anagha | Admin CRUD in UI |
| Commission inbox + reply / accept / reject | PROJ-92 | Anagha | Admin review UI |
| Commission reply, status, customer email API | PROJ-93 | Shiyun | Backend + email on reply |
| Admin notification on new request | PROJ-96 | Shiyun | Email to Sandra on submit |
| auth-service extraction | PROJ-95, 104, 115–116 | Shiyun / Nikitha | **Done on `develop`** — `apps/auth-service` + `libs/common-security` |
| Service layers | PROJ-95, 110 | Shiyun | Spring service layer |
| Multipart upload hardening | PROJ-107 | Owen | Admin upload edge cases |
| Dev/staging redeploy + admin demo | PROJ-104, 113 | Nikitha | Admin flows on Azure |
| Postman admin flows | PROJ-98 | Owen | Collection updated |

**Milestone check — end of Sprint 3 (Jul 3):**
- [ ] Manage Portfolio list + Add/Edit/Delete artwork in admin UI (PROJ-89–91)
- [ ] Commission inbox with reply, Accept, Reject; customer receives reply email (PROJ-92, 93)

---

## Phase 3 — Integration & Content
**June 19 – July 17, 2026** *(Sprints 3–4)*

Goal: Complete admin panel, RFP public-site requirements, SEO, branding, social media, and mobile polish.

### Sprint 4 · Jul 3 – Jul 17 *(PROJ-118 – PROJ-152)*

**RFP, production, social & handover**

| Task | PROJ | Owner | RFP / deliverable |
|---|---|---|---|
| Home page hero section | PROJ-128 | Anagha | Branding & Visual Identity (#9) |
| About page — artist, process, clients | PROJ-125 | Anagha | Trust Signals (#5) |
| Artist statement + testimonials *(extends About)* | PROJ-127 | Anagha | Trust Signals (#5) |
| Contact page | PROJ-126 | Anagha | Site map / client contact |
| Mobile-first responsive polish | PROJ-129 | Anagha | Mobile-First Design (#6) |
| Fast-loading image optimisation | PROJ-148 | Nikitha | Mobile-First Design (#6) |
| SEO meta tags + sitemap | PROJ-131, 137 | Anagha / Shiyun | Search Visibility (#1) |
| Google Business Profile setup + maintenance notes | PROJ-120 | Owen | Search Visibility (#1) |
| Instagram account + footer social links | PROJ-132 | Anagha | Social Media Integration (#8) |
| Instagram feed on home page | PROJ-133 | Jasmeen | Social Media Integration (#8) |
| Instagram posting guidance for Sandra | PROJ-123 | Owen | Social Media Integration (#8) |
| Logo / wordmark + site-wide colour palette | PROJ-131 | Anagha | Branding & Visual Identity (#9) |
| Production Azure + Blob/CDN + CI/CD | PROJ-147–149 | Nikitha | App live on Azure |
| Production PostgreSQL | PROJ-142, 145 | Jasmeen | DB migrated to production |
| End-to-end QA on production | PROJ-143, 146 | Jasmeen | QA sign-off checklist |
| Admin + site maintenance guide for Sandra | PROJ-121 | Owen | Portfolio/commissions in admin; **About/Home/Contact = dev team** |
| Production content load with client | PROJ-124 | Owen | Portfolio with initial content |
| Final Postman Collection export | PROJ-136 | Shiyun | API handover |
| README and docs finalised | PROJ-139 | Shiyun | Repo docs complete |
| Sprint demo + Sandra walkthrough | PROJ-119 | Owen | Client handover |
| Course presentation prep *(post-sprint; track in Jira or Meeting-Notes)* | PROJ-122, 140, 145 | Team | Aug 14 course deadline |

**Milestone check — end of Sprint 4 (Jul 17):**
- [ ] All RFP requirements addressed
- [ ] Mobile experience verified on real devices
- [ ] SEO structure reviewed
- [ ] Social media linked from site; **Instagram feed visible on home page**
- [ ] Production site live; Sandra admin walkthrough complete
- [ ] Handover doc states what Sandra can edit in admin vs. what requires a dev deploy (PROJ-121)

---

## Post-sprint — course deliverables
**July 17 – August 14, 2026**

After Sprint 4 closes, the team completes instructor/course requirements by the **Aug 14** deadline:

| Task | Owner | Deliverable |
|---|---|---|
| Final demo + submission | Full team | Aug 14 deadline |
| Course presentation delivered | Full team | Slide deck + live demo |

**Milestone check — final (Aug 14):**
- [ ] Website live and publicly accessible
- [ ] Sandra can log in and manage artwork independently
- [ ] All course deliverables submitted
- [ ] Presentation delivered

---

## Phase 4 — Polish & Deploy *(Sprint 4 + post-sprint)*
**July 3 – August 14, 2026**

Goal: Production deployment on Azure, final QA, client handover, and course deliverables. Production and handover work is scheduled in **Sprint 4 (Jul 3 – Jul 17)**; presentation and submission fall in the **post-sprint window through Aug 14**.

*(Former Sprint 5–7 breakdown is consolidated into Sprint 4 above.)*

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

## Jira PROJ key map

Full cross-sprint key ranges and collision rules: [jira_proj_key_map.md](../../../tools/jira_proj_key_map.md) *(repo `tools/`)*.

Sprint 1 uses **PROJ-6–55**, **PROJ-15** (Docker), **PROJ-18** (mid-sprint check-in). **PROJ-57+ is Sprint 2 onward** — do not create Sprint 1 tickets at PROJ-59–61 (those are Sprint 2 portfolio, detail, commission form).

---

## Acceptance Criteria (PROJ-35)

- [x] `docs/project/capstone-milestones.md` in repo
- [x] Covers foundation sprint and next 1–2 build phases at high level
- [x] Linked from README or Meeting-Notes
- [x] Team reviewed in sprint sync

---

*Last updated: 2026-06-02 · Author: Shiyun Li · PROJ-35 (milestone outline)*

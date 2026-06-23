# Capstone Milestones — Sandra's Art

**Team:** JASON  
**Instructor:** Mehdi Shokrani  
**Course Duration:** May 4, 2026 – July 31, 2026  
**Project:** Digital presence for Sandra Armstrong — handcrafted wood mosaic artist (Calgary)

> **Team roles (effective 2026-06-18):** Owen — frontend (backend assistance); Anagha — frontend assistance, backend assistance; Shiyun — backend & architecture lead. Sprint task assignees below reflect Jira at time of planning; see [team-and-tech-stack.md](team-and-tech-stack.md) for current ownership.

> This document provides a lightweight internal outline of capstone phases and sprints for the team and instructor.  
> See `docs/project/` for detailed task specs and `mvp-api-contract.md` for API documentation.

**Jira sprint calendar (source of truth for task dates):** four **2-week** sprints, each starting when the prior sprint ends:

| Sprint | Dates |
|--------|-------|
| Sprint 1 | May 22 – Jun 5, 2026 |
| Sprint 2 | Jun 5 – Jun 19, 2026 |
| Sprint 3 | Jun 19 – Jul 3, 2026 |
| Sprint 4 *(final Jira sprint)* | Jul 3 – Jul 17, 2026 |

**Course presentations & submission** *(outside sprint boundaries — track in Meeting-Notes or ad-hoc Jira)*:

| Milestone | Date | Notes |
|-----------|------|-------|
| **Design review presentation** | **Jun 19, 2026** | Aligns with Sprint 2 close (PROJ-58 demo / checkpoint) |
| **Technical review presentation** | **TBD** *(confirm with instructor)* | After Sprint 3 build; **not** a Sprint 4 scope extension |
| **Final submission deadline** | **Jul 31, 2026** | All course deliverables due |

**Post-sprint window (after Sprint 4 closes):** Jul 17 – Jul 31 — technical review (if scheduled), presentation polish, and final submission. **Do not extend Sprint 4 Jira dates to Jul 31.**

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
| **Phase 4 — Polish & Deploy** | Jul 3 – Jul 31 | Production deployment, QA, handover *(Sprint 4 Jul 3–17)*; post-sprint presentations + **final submission Jul 31** |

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

### Sprint 2 · Jun 5 – Jun 19 *(PROJ-57 – PROJ-131)*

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
| Admin notification on new request *(stub OK in S2; full in S3 PROJ-164)* | PROJ-71 | Shiyun | Sandra notified on submit |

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

**Milestone check — end of Sprint 2 (Jun 19) — design review presentation:**
- [ ] **Design review presentation** delivered Jun 19 (PROJ-58)
- [ ] All MVP API endpoints implemented and Postman-tested (PROJ-70)
- [ ] Frontend portfolio, detail, commission form, service clarity wired (PROJ-60–61, 63)
- [ ] Admin login + read-only commission list (PROJ-62, 63)

### Sprint 3 · Jun 19 – Jul 3 *(PROJ-132–241)*

**Admin Panel & Content Management**

| Task | PROJ | Owner | Deliverable |
|---|---|---|---|
| Admin dashboard + Manage Portfolio list | PROJ-140 | Anagha | Filter, +Add, edit/delete per wireframe |
| Add Piece / edit / delete artwork UI | PROJ-143 | Anagha | Admin CRUD in UI |
| Commission inbox + reply / accept / reject | PROJ-152 | Anagha | Admin review UI |
| Commission reply, status, customer email API | PROJ-155 | Shiyun | Backend + email on reply |
| Admin notification on new request | PROJ-164 | Shiyun | Email to Sandra on submit |
| auth-service extraction | PROJ-161 | Shiyun / Nikitha | **Done on `develop`** — `apps/auth-service` + `libs/common-security` |
| Service layers | PROJ-158 | Shiyun | Spring service layer |
| Multipart upload hardening | PROJ-176 | Owen | Admin upload edge cases |
| Dev/staging redeploy + admin demo | PROJ-197 | Nikitha | Admin flows on Azure |
| Postman admin flows | PROJ-173 | Owen | Collection updated |
| **Public artwork pricing on portfolio** | PROJ-218 | Anagha | Client: pricing public |
| **Super admin role + user management** | PROJ-227 | Shiyun / Anagha | ADMIN vs SUPER_ADMIN |
| **AI-assisted commission review (API + UI)** | PROJ-221 | Shiyun / Anagha | Automated review assist |
| **Payment ADR + Helcim-ready stub** | PROJ-236 | Shiyun | Future Helcim; fees to client |
| **Client doc: custom admin + commission storage** | PROJ-215 | Owen | Erin Q&A |

**Milestone check — end of Sprint 3 (Jul 3):**
- [ ] Manage Portfolio list + Add/Edit/Delete artwork in admin UI (PROJ-140, PROJ-143, PROJ-146, PROJ-149)
- [ ] Commission inbox with reply, Accept, Reject; customer receives reply email (PROJ-152, PROJ-155)
- [ ] **AI review suggestions** in inbox; Sandra edits before send (PROJ-221, PROJ-233)
- [ ] **Super admin** can manage admin users (PROJ-227, PROJ-230, PROJ-224)

---

## Phase 3 — Integration & Content
**June 19 – July 17, 2026** *(Sprints 3–4)*

Goal: Complete admin panel, RFP public-site requirements, SEO, branding, social media, and mobile polish.

### Sprint 4 · Jul 3 – Jul 17 *(PROJ-242–363)*

**RFP, production, social & handover**

| Task | PROJ | Owner | RFP / deliverable |
|---|---|---|---|
| Home page hero section | PROJ-280 | Anagha | Branding & Visual Identity (#9) |
| About page — artist, process, clients | PROJ-271 | Anagha | Trust Signals (#5) |
| Artist statement + testimonials *(extends About)* | PROJ-277 | Anagha | Trust Signals (#5) |
| Contact page | PROJ-274 | Anagha | Site map / client contact |
| Mobile-first responsive polish | PROJ-283 | Anagha | Mobile-First Design (#6) |
| Fast-loading image optimisation | PROJ-355 | Nikitha | Mobile-First Design (#6) |
| SEO meta tags + sitemap | PROJ-286 | Anagha / Shiyun | Search Visibility (#1) |
| Google Business Profile setup + maintenance notes | PROJ-250 | Owen | Search Visibility (#1) |
| Instagram account + footer social links | PROJ-298 | Anagha | Social Media Integration (#8) |
| Instagram feed on home page | PROJ-301 | Jasmeen | Social Media Integration (#8) |
| Instagram posting guidance for Sandra | PROJ-259 | Owen | Social Media Integration (#8) |
| Logo / wordmark + site-wide colour palette | PROJ-289 | Anagha | Branding & Visual Identity (#9) |
| **Branding recommendations for Sandra** | PROJ-292 | Anagha | Client has no branding yet |
| **Helcim payment checkout (available pieces)** | PROJ-325 | Shiyun | Online payments option |
| **Pay online UI on artwork detail** | PROJ-295 | Anagha | Helcim checkout |
| **Commission deposit on accept** | PROJ-328 | Shiyun | Payments after inquiry |
| **Custom domain + DNS** | PROJ-361 | Nikitha | Client requested domain setup |
| **Payments + AI review handover guides** | PROJ-265, PROJ-268 | Owen | Client maintenance docs |
| Production Azure + Blob/CDN + CI/CD | PROJ-349 | Nikitha | App live on Azure |
| Production PostgreSQL | PROJ-331 | Jasmeen | DB migrated to production |
| End-to-end QA on production | PROJ-334 | Jasmeen | QA sign-off checklist |
| Admin + site maintenance guide for Sandra | PROJ-253 | Owen | Portfolio/commissions in admin; **About/Home/Contact = dev team** |
| Production content load with client | PROJ-262 | Owen | Portfolio with initial content |
| Final Postman Collection export | PROJ-310 | Shiyun | API handover |
| README and docs finalised | PROJ-319 | Shiyun | Repo docs complete |
| Sprint demo + Sandra walkthrough | PROJ-247 | Owen | Client handover |
| Course presentation prep *(draft in Sprint 4; deliver post-sprint)* | PROJ-256 | Team | Technical review + **Jul 31** final submission |

**Milestone check — end of Sprint 4 (Jul 17):**
- [ ] All RFP requirements addressed
- [ ] Mobile experience verified on real devices
- [ ] SEO structure reviewed
- [ ] Social media linked from site; **Instagram feed visible on home page**
- [ ] Production site live; Sandra admin walkthrough complete
- [ ] Handover doc states what Sandra can edit in admin vs. what requires a dev deploy (PROJ-253)
- [ ] **Online payments** documented; Helcim sandbox demo or signed deferral (PROJ-265)
- [ ] **Custom domain** configured or DNS handoff complete (PROJ-361)

---

## Post-sprint — course deliverables
**July 17 – July 31, 2026**

After Sprint 4 closes **Jul 17**, the team completes instructor/course requirements by **Jul 31**:

| Task | When | Owner | Deliverable |
|---|---|---|---|
| **Technical review presentation** | TBD *(confirm with instructor)* | Full team | Architecture + implementation demo |
| Presentation polish + rehearsal | Jul 17 – Jul 31 | Full team | Slide deck + live demo ready |
| **Final submission** | **Jul 31, 2026** | Full team | All course deliverables submitted |

**Milestone check — final (Jul 31):**
- [ ] Website live and publicly accessible
- [ ] Sandra can log in and manage artwork independently
- [ ] **Technical review presentation** completed *(date per instructor)*
- [ ] All course deliverables submitted by **Jul 31**

---

## Phase 4 — Polish & Deploy *(Sprint 4 + post-sprint)*
**July 3 – July 31, 2026**

Goal: Production deployment on Azure, final QA, client handover, and course deliverables. Production and handover work is scheduled in **Sprint 4 (Jul 3 – Jul 17)**; **technical review** (date TBD) and **final submission (Jul 31)** fall in the **post-sprint window Jul 17 – Jul 31** — not inside the Sprint 4 Jira sprint.

*(Former Sprint 5–7 breakdown is consolidated into Sprint 4 above.)*

---

## RFP Requirements Traceability

| RFP Requirement | Phase | Primary Owner |
|---|---|---|
| Search Visibility & SEO | Phase 3 | Owen / Anagha |
| Portfolio (artwork gallery) | Phase 2 | Owen / Shiyun |
| Service Clarity (commissions info) | Phase 2 | Owen (Anagha assistance) |
| Lead Capture (commission form) | Phase 2 | Owen / Shiyun |
| Trust Signals (About, testimonials) | Phase 3 | Owen (Anagha assistance) |
| Mobile-First Design | Phase 3 | Owen (Anagha assistance) |
| Admin Capability (artwork CRUD) | Phase 2–3 | Shiyun (Owen / Anagha assistance) |
| Social Media Integration | Phase 3 | Owen (Anagha assistance) |
| Branding & Visual Identity | Phase 3 | Owen (Anagha assistance) |
| Deployment & Documentation | Phase 4 | Nikitha / Jasmeen / Owen |

---

## Jira PROJ key map

Full cross-sprint key ranges and collision rules: [jira_proj_key_map.md](../../../tools/jira_proj_key_map.md) *(repo `tools/`)*.

Sprint 1 uses **PROJ-6–55**, **PROJ-15** (Docker), **PROJ-18** (mid-sprint check-in). **PROJ-57–131 is Sprint 2** — do not create Sprint 1 tickets at PROJ-59–61 (those are Sprint 2 portfolio, detail, commission form). **Sprint 3** uses **PROJ-132–241**; **Sprint 4** uses **PROJ-242–363** (see agent full specs).

---

## Acceptance Criteria (PROJ-35)

- [x] `docs/project/capstone-milestones.md` in repo
- [x] Covers foundation sprint and next 1–2 build phases at high level
- [x] Linked from README or Meeting-Notes
- [x] Team reviewed in sprint sync

---

*Last updated: 2026-06-09 · Author: Shiyun Li · PROJ-35 (milestone outline)*
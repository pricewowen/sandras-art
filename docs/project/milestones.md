# Capstone Milestones — Sandra Armstrong

**Team:** JASON  
**Instructor:** Mehdi Shokrani  
**Course Duration:** May 4, 2026 – July 31, 2026  
**Project:** Digital presence for Sandra Armstrong — handcrafted wood mosaic artist (Calgary)

> **Team roles (effective 2026-06-18):** Owen — **frontend lead**, PM, backend assistance; Anagha — frontend assistance, backend assistance (no microservices); Shiyun — backend & architecture lead. Sprint task assignees below reflect Jira; see [team.md](team.md) for current ownership.

> This document provides a lightweight internal outline of capstone phases and sprints for the team and instructor.  
> See `docs/project/` for detailed task specs and `contract.md` for API documentation.

**Jira sprint calendar (source of truth for task dates):** five chained sprints (Sprint 2 is **3 weeks**; Sprints 3–4 are **2 weeks** each; Sprint 5 runs **Jul 24–31**):

| Sprint | Dates |
|--------|-------|
| Sprint 1 | May 22 – Jun 5, 2026 |
| Sprint 2 | Jun 5 – Jun 26 |
| Sprint 3 | Jun 26 – Jul 10 |
| Sprint 4 | Jul 10 – Jul 24 |
| **Sprint 5** *(final)* | **Jul 24 – Jul 31** |

**Course presentations & submission:**

| Milestone | Date | Sprint |
|-----------|------|--------|
| **Design review presentation** | **Jun 26, 2026** | Sprint 2 (PROJ-58) |
| **Sprint 4 production demo** | **Jul 24, 2026** | Sprint 4 (PROJ-247) |
| **Technical review presentation** | **Jul 28–31, 2026** *(confirm with instructor)* | Sprint 5 (PROJ-395) |
| **Final submission deadline** | **Jul 31, 2026** | Sprint 5 (PROJ-395) |

---

## Project Goal

Establish a professional, visually compelling digital presence that showcases Sandra's craftsmanship, improves discoverability, and enables customer inquiries and commissions — replacing word-of-mouth as the primary discovery channel.

---

## Phase Overview

| Phase | Period | Focus |
|---|---|---|
| **Phase 1 — Discovery** | May 22 – Jun 5 | Architecture, planning, contracts, infrastructure setup *(Sprint 1)* |
| **Phase 2 — Core Build** | Jun 5 – Jun 26 | Backend API, frontend UI, database, image storage *(Sprint 2)* |
| **Phase 3 — Integration** | Jun 26 – Jul 24 | Admin panel, production deploy, RFP public site *(Sprints 3–4)* |
| **Phase 4 — Handover & submission** | Jul 24 – Jul 31 | Client handover docs, walkthrough, presentations, **final submission** *(Sprint 5)* |

---

## Phase 1 — Discovery & Foundation
**May 4 – May 30, 2026**

Goal: Define architecture, establish team norms, set up infrastructure, and produce all planning documents before a single line of product code is written.

### Sprint 1 · May 22 – Jun 5

**Architecture & Planning (PROJ-3)**

| Task | Owner | Deliverable |
|---|---|---|
| C4 diagram — microservices on Azure | Shiyun | `docs/architecture/c4.svg` |
| Draft MVP REST API contracts | Shiyun | `docs/api/contract.md` + Postman Collection |
| Plan admin authentication (ADR) | Shiyun | Auth ADR in API contract |
| Document MVP non-functional requirements | Shiyun | NFR section in API contract |
| Internal capstone milestone outline | Shiyun | `docs/project/milestones.md` |
| Draft ERD for MVP database | Jasmeen | `docs/database/erd.svg` |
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

### Sprint 2 · Jun 5 – Jun 26 *(PROJ-57 – PROJ-131)*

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

**Milestone check — end of Sprint 2 (Jun 26) — design review presentation:**
- [ ] **Design review presentation** delivered Jun 26 (PROJ-58)
- [ ] All MVP API endpoints implemented and Postman-tested (PROJ-70)
- [ ] Frontend portfolio, detail, commission form, service clarity wired (PROJ-60–61, 63)
- [ ] Admin login + read-only commission list (PROJ-62, 63)

### Sprint 3 · Jun 26 – Jul 10 *(PROJ-132–241)*

**Admin Panel & Content Management**

| Task | PROJ | Owner | Deliverable |
|---|---|---|---|
| Admin dashboard + Manage Portfolio list | PROJ-140 | Owen | Filter, +Add, edit/delete per wireframe |
| Add Piece / edit / delete artwork UI | PROJ-143 | Owen | Admin CRUD in UI |
| Commission inbox + reply / accept / reject | PROJ-152 | Owen | Admin review UI |
| Commission reply, status, customer email API | PROJ-155 | Shiyun | Backend + email on reply |
| Admin notification on new request | PROJ-164 | Shiyun | Email to Sandra on submit |
| auth-service extraction | PROJ-161 | Shiyun / Nikitha | **Done on `develop`** — `apps/auth-service` + `libs/common-security` |
| Service layers | PROJ-158 | Shiyun | Spring service layer |
| Multipart upload hardening | PROJ-176 | Anagha | Admin upload edge cases |
| Dev/prod redeploy + admin demo | PROJ-197 | Nikitha | Admin flows on Azure |
| Postman admin flows | PROJ-173 | Shiyun | Collection updated |
| **Public artwork pricing on shop (not portfolio)** | PROJ-218 | Anagha | Shop cards/detail show price; portfolio does not |
| **Super admin role + user management** | PROJ-227 | Shiyun | ADMIN vs SUPER_ADMIN; UI PROJ-224 → Anagha |
| **Payment ADR + Stripe-ready stub** | PROJ-236 | Shiyun | Future Stripe; fees to client |
| **Client doc: custom admin + commission storage** | PROJ-215 | Owen | `docs/handover/custom-admin-and-commission-storage.md` |

**Milestone check — end of Sprint 3 (Jul 10):**
- [ ] Manage Portfolio list + Add/Edit/Delete artwork in admin UI (PROJ-140, PROJ-143, PROJ-146, PROJ-149)
- [ ] Commission inbox with reply, Accept, Reject; customer receives reply email (PROJ-152, PROJ-155)
- [ ] **Super admin** can manage admin users (PROJ-227, PROJ-230, PROJ-224)

---

## Phase 3 — Integration & Content
**June 26 – July 24, 2026** *(Sprints 3–4)*

Goal: Complete admin panel, RFP public-site requirements, SEO, branding, social media, and mobile polish.

### Sprint 4 · Jul 10 – Jul 24 *(PROJ-242–420 features)*

**RFP, production, customer accounts & payments — feature build only**

| Task | PROJ | Owner | Deliverable |
|---|---|---|---|
| Home page hero section | PROJ-280 | Owen | Branding & Visual Identity (#9) |
| About page — artist, process, clients | PROJ-271 | Owen | Trust Signals (#5) |
| Artist statement on About | PROJ-277 | Anagha | Trust Signals (#5) |
| Contact page | PROJ-274 | Owen | Site map / client contact |
| Mobile-first responsive polish | PROJ-283 | Owen | Mobile-First Design (#6) |
| SEO meta tags + sitemap | PROJ-286 | Anagha / Shiyun | Search Visibility (#1) |
| Google Business Profile setup | PROJ-250 | Owen | Search Visibility (#1) |
| Instagram account + footer social links | PROJ-298 | Anagha | Social Media Integration (#8) |
| Instagram feed on home page | PROJ-301 | Jasmeen | Social Media Integration (#8) |
| Stripe payment checkout | PROJ-325 | Shiyun | Online payments — **done** (`StripePaymentAdapter` when key set; stub only when `APP_PAYMENTS_ALLOW_STUB=true`) |
| Pay online UI on artwork detail | PROJ-295 | Owen | Stripe checkout UI wired; live charges need merchant key |
| Production Azure + Blob + CI/CD | PROJ-349 | Nikitha | App live on Azure (Canada Central; includes order-service). Images via Blob only — no CDN. |
| Production PostgreSQL | PROJ-331 | Jasmeen | DB migrated to production (**4 DBs**) |
| **Customer register + login** | PROJ-364–366 | Shiyun / Owen | **Done** — register/login wired; sign-up Terms+Privacy checkbox; forgot/reset password end-to-end (`/forgot-password` → email → `/reset-password`) |
| Admin AI assist | PROJ-394–399 | Anagha / Owen | **Done** — `/admin/ai/**` + Studio settings (OpenRouter / Instagram); UI wires describe / summary / draft reply |
| **Commission history** | PROJ-373 | Owen | Customer account — list + detail |
| Production content load with client | PROJ-262 | Owen | Portfolio with initial content |
| Legal pages + footer links | — | Team | `/privacy`, `/terms` (Alberta PIPA); identity Sandra Armstrong |

*Sprint 5 (Jul 24–31):* **handover docs**, Sandra walkthrough, presentations, **Jul 31 submission** — see `agent/Jira_Sprint5_Instructions.md` *(CAPSTONE sibling folder, outside this repo)*.

**Milestone check — end of Sprint 4 (Jul 24):**
- [ ] All RFP requirements addressed on production
- [x] **Customer auth** + Admin AI assist on the product (confirm production secrets)
- [ ] Production site live; all features verified internally
- [x] Handover docs and walkthrough delivered (Sprint 5, Aug 2026)

---

### Sprint 5 · Jul 24 – Jul 31 *(handover & submission)*

**Client handover, QA sign-off, presentations, Jul 31 submission**

| Task | PROJ | Owner | Deliverable |
|---|---|---|---|
| Admin guide for Sandra | PROJ-253 | Owen | Portfolio/commissions; can/cannot edit |
| Payments handover guide | PROJ-265 | Owen | Stripe + fee policy |
| Instagram posting guidance | PROJ-259 | Owen | Social maintenance |
| Customer accounts guide | PROJ-398 | Owen | Sign-up + account flows |
| Production support guide | PROJ-268 | Owen | Escalation paths |
| **Sandra walkthrough on production** | PROJ-247 | Owen | Client handover |
| Production QA sign-off (all flows) | PROJ-397 | Jasmeen | QA appendix |
| Final Postman + README | PROJ-310, 319 | Shiyun | API handover |
| Technical review + **Jul 31 submission** | PROJ-395, 412, 415, 418 | Team | Course deliverables |

**Milestone check — final (Jul 31):**
- [x] Website live and publicly accessible
- [x] Sandra can use admin **and** customer flows independently
- [x] **Handover package** delivered to Erin/Sandra (Aug 2026)
- [ ] **Technical review presentation** completed
- [ ] All course deliverables submitted by **Jul 31**

---

## Sprint 5 — handover, walkthrough & submission
**July 24 – July 31, 2026**

**Client handover is complete (August 2026).** Walkthrough, admin guide, and handover package were delivered to Erin and Sandra. Remaining items are course presentation/submission and post-handover maintenance.

After Sprint 4 closes **Jul 24** (features on production), the team delivers handover docs, Sandra walkthrough, and course submission by **Jul 31**.

| Task | When | Owner | Deliverable |
|---|---|---|---|
| **Technical review presentation** | TBD *(confirm with instructor)* | Full team | Architecture + implementation demo |
| Presentation polish + rehearsal | Jul 24 – Jul 31 | Full team | Slide deck + live demo ready |
| **Final submission** | **Jul 31, 2026** | Full team | All course deliverables submitted |

**Milestone check — final (Jul 31):**
- [ ] Website live and publicly accessible
- [ ] Sandra can log in and manage artwork independently
- [ ] **Technical review presentation** completed *(date per instructor)*
- [ ] All course deliverables submitted by **Jul 31**

---

## Phase 4 — Handover & submission *(Sprint 5)*
**July 24 – July 31, 2026**

Goal: Client handover docs, Sandra walkthrough, course presentations, and **final submission Jul 31**. **Client handover delivered Aug 2026.** Customer accounts, Stripe checkout (with stub fallback), Admin AI assist, and Studio settings were built in Sprint 4.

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

Full cross-sprint key ranges and collision rules live in the CAPSTONE sibling `tools/jira_proj_key_map.md` *(outside this repo)*.

Sprint 1 uses **PROJ-6–55**, **PROJ-15** (Docker), **PROJ-18** (mid-sprint check-in). **PROJ-57–131 is Sprint 2** — do not create Sprint 1 tickets at PROJ-59–61 (those are Sprint 2 portfolio, detail, commission form). **Sprint 3** uses **PROJ-132–241**; **Sprint 4** uses **PROJ-242–363** (see CAPSTONE sibling `agent/` full specs).

---

## Acceptance Criteria (PROJ-35)

- [x] `docs/project/milestones.md` in repo
- [x] Covers foundation sprint and next 1–2 build phases at high level
- [x] Linked from README or Meeting-Notes
- [x] Team reviewed in sprint sync

---

*Last updated: 2026-07-20 · mid Sprint 4 alignment · Author: Shiyun Li · PROJ-35 (milestone outline)*
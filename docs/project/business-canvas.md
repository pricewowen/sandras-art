# Business Canvas — Sandra's Art

From business understanding to Sprint 1 product backlog.

---

## Problem statement

Sandra Armstrong, a Calgary wood mosaic artist, has **no website or social media**. Her work is found only through word-of-mouth and in-person exposure, so she cannot showcase her portfolio widely, build online credibility, or receive steady commission inquiries. Local search (e.g. custom wood wall art Calgary, wood mosaic art) does not surface her business.

---

## Solution statement

A **mobile-first portfolio and commission website** that showcases wall art, tables, and custom work; captures structured commission requests (contact, piece type, dimensions, style, timeline, budget); supports local SEO and Google Business Profile; and lets Sandra update content through a simple admin path. Built with Next.js, Spring Boot, PostgreSQL, and Azure.

---

## End users

- **Art buyers and homeowners** — browse portfolio, view materials and dimensions, inquire about pieces  
- **Commission clients** — submit custom project details online  
- **Mobile visitors** — discover and view work on phone  
- **Sandra (admin)** — manage artwork listings and review inquiries  

---

## Other stakeholders

- **Sandra Armstrong** — client; owns outcomes and content  
- **Erin Gates** — liaison; scope and approvals  
- **Capstone team (JASON)** — design, build, deploy, document  
- **Instructor** — capstone evaluation  
- **Search and social audiences** — Google, Instagram (discovery channels)  

---

## Competitive analysis

Compared with **word-of-mouth only**, **Instagram alone**, **Etsy/marketplaces**, and **generic Squarespace/Wix templates**:

- Competitors offer speed or audience, but lack Sandra-specific storytelling, local Calgary SEO, and a **structured commission workflow**  
- Generic templates do not highlight wood mosaic craftsmanship or custom installations  
- This project targets a **dedicated, searchable, commission-ready** site—not a replaceable gallery theme  

---

## Differentiators

- Craft-focused portfolio (materials, process, custom installations)  
- Structured commission form aligned to client needs  
- Local SEO and Google Business Profile focus  
- Mobile-first, fast-loading imagery  
- Trust content: About, artist statement, professional photos  
- Purpose-built for Sandra's categories (wall art, tables, commissions)  

---

## Elevator pitch

*"Sandra's Art is a one-stop online portfolio for a Calgary wood mosaic artist—helping buyers discover her work, submit commission requests, and trust her craftsmanship through professional presentation and local search."*

---

## Assumptions

- Client wants a custom capstone build (CMS vs custom to be confirmed with Erin)  
- Commission submissions stored in the application database for MVP  
- Sandra can provide photos and text for initial portfolio content  
- Single admin user (Sandra) for v1  
- Azure and GitHub available for hosting and CI  

---

## Constraints

- Fixed capstone semester and sprint dates  
- Five-person team; parallel work across roles  
- Client reply timing affects scope and content decisions  
- Limited budget (student / minimal client spend)  
- Course-mandated stack: Next.js, Spring Boot, PostgreSQL, Azure  

---

## Technical skills

- **PM:** Jira, client discovery, scope documentation  
- **UX / frontend:** Figma, Next.js, TypeScript, Tailwind  
- **Backend:** Java 21, Spring Boot, REST, Flyway  
- **Database:** PostgreSQL, ERD, migrations  
- **Architecture:** C4, API contracts, ADRs  
- **DevOps:** Docker, GitHub Actions, Azure  

---

## Milestones

| When | Milestone |
|------|-----------|
| May 22 | Kickoff, team agreements, shared Drive |
| May 26–28 | Site map, low-fi prototypes, ERD, Spring scaffold |
| May 29 | Business canvas, CMS decision draft |
| Jun 2–4 | High-fi prototypes, API contract, scope email to Erin |
| Jun 5 | Sprint 1 retro; backlog ready for build phase |

---

## Canvas → product backlog (Sprint 1)

| Canvas area | Jira epic | Backlog focus |
|-------------|-----------|---------------|
| Problem, stakeholders, scope | **E1** | Erin discovery, MVP sign-off, working agreements, risk log |
| End users, differentiators (UX) | **E2** | Site map, low/high-fi prototypes, Next.js scaffold, placeholder routes |
| Solution (architecture) | **E3** | C4, ERD, API contract, auth ADR, NFR draft |
| Solution (data & services) | **E4** | Postgres locally, schema v0.1, artwork-service, health endpoint |
| Skills, tooling | **E5** | Monorepo docs, CI plan, Azure plan, README quick-start |

**Sprint 1 issues:** see Jira PROJ board or `tools/jira_sprint1_instructions.md`.

---

*This canvas is a living document. It will be updated as client discovery (Erin/Sandra), MVP scope sign-off, and later sprints add confirmed details.*

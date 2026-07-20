# Sprint 2 - Kickoff, Meetings, Retro, and Risk Log

> **Superseded (scope):** Risk **#10 Customer review system** (and the Sprint 1 carry-forward) were later **cancelled**. See [sprint-3-kickoff-syncs-risk-log.md](sprint-3-kickoff-syncs-risk-log.md) — reviews dropped; AI redirected to **admin assist**. Historical Sprint 2 narrative below is unchanged.

## Description

This file tracks Sprint 2 project coordination work (PROJ-57, PROJ-86, PROJ-81, PROJ-82, PROJ-83):

- Kickoff completed on Jun 5
- Mid-sprint check-in and risk log updates (Jun 11, Jun 25)
- Design review presentation (Jun 26) — deadline met; some build work extended to Jul 3
- Build-phase retro before Sprint 3
- Risk log updates with mitigation plans

## Team Process

- Online team meetings happen every Wednesday
- In-person team meetings happen every Friday when schedules allow
- **Jul 3 week:** Friday in-person sync **cancelled** — use Wednesday online sync + async Jira/PR updates until in-person resumes
- Team members open pull requests when their task is done
- Owen merges pull requests after review/approval
- If work is handed off to another person, the task must say when the handoff happens

## Acceptance Criteria

- [x] Kickoff completed Jun 5
- [x] Blockers documented in Jira or risk log before Jun 11 sync
- [x] Retro notes added in `Meeting-Notes`
- [x] At least 3 actions listed for Sprint 3
- [x] Risk log has at least 5 risks, each with mitigation
- [x] Risk log updated after Jun 11 sync
- [x] Risk log updated after Jun 25 sync

## Meeting Records

### Kickoff Meeting (PROJ-86)

- Date: 2026-06-05
- Result: Completed
- Main outcome: Team aligned on Sprint 2 build goal — MVP portfolio and commission flows end-to-end via microservices (JWT auth, commission-service, gateway as public API, Azure dev deploy)
- Sprint goal communicated: Implement real artwork gallery, commission persistence, admin JWT login, commission-service extraction, and Azure dev stack; align Postman and `mvp-api-contract.md`

### Wednesday Online Sync — Mid-Sprint (PROJ-81)

- Date: 2026-06-11
- Purpose: Share progress, identify blockers, and rebalance work
- Requirement: Any blocker must be logged in Jira or risk log
- Notes: Gateway/microservices replan and frontend lag flagged; workload rebalanced (Owen ↔ Anagha role swap on frontend)

### Wednesday Online Sync — Risk Log Update (PROJ-82)

- Date: 2026-06-25
- Purpose: Update risk log before design review; confirm demo scope
- Requirement: At least 5 active risks with mitigation documented

### Design Review Week — Presentation Timeline (PROJ-58)

- Design review delivery: **2026-06-26** (deadline met)
- **Cause chain:** Everyone busy with classes/work during the week → **slides not finished until Thursday night (Jun 25)** → **no meaningful practice Wed Jun 24 or Thu Jun 25** → team **crammed slide finalization + rehearsal Friday morning (Jun 26)** before presentation
- Impact: Design review delivered on time, but integration, Azure deploy, and remaining frontend work slipped to **Jul 3**

### Friday In-Person Meeting

- Date: 2026-06-20 (last in-person before design review week)
- Purpose: Review active work, handoffs, and sprint coordination
- Requirement: Confirm who owns each task going into design review week

### Build-Phase Retrospective (PROJ-83)

- Date: 2026-06-26
- Notes stored in: `Meeting-Notes` (Sprint 2 build-phase retro)
- Requirement: Capture what worked, what did not, and Sprint 3 actions
- Note: Some implementation tasks closed **Jul 3** after retro; retro actions below still apply to Sprint 3

## Blockers (Documented Before Jun 11 Sync)

### Blocker 1 - No API gateway — monolith-style start on artwork-service

- Date logged: 2026-06-11
- Impact: All traffic went through `artwork-service` (`:8080`) first; commission, auth, and routing bolted on later; ~1 week Jira replan and rework
- Action taken: Scaffold api-gateway (`PROJ-71`, `PROJ-113`); document gateway-first rule in architecture docs
- Owner: Shiyun (gateway + routes) · Owen (Jira/docs)

### Blocker 2 - Frontend behind API delivery

- Date logged: 2026-06-11
- Impact: Portfolio, commission form, and admin UI not keeping pace with backend microservices
- Action taken: Owen ↔ Anagha role swap; prioritize gateway URL (`:8082`) for all frontend API calls
- Owner: Owen

### Blocker 3 - Client responses slow to none

- Date logged: 2026-06-11
- Impact: Scope confirmations delayed; team proceeds on documented assumptions
- Action taken: Logged in risk log; Owen continues Erin liaison only when Sandra timeline affected
- Owner: Owen

### Blocker 4 - Azure dev stack incomplete

- Date logged: 2026-06-11
- Impact: Cannot demo full stack from Azure gateway URL; partial deploy only
- Action taken: Nikitha continues `PROJ-77` / `PROJ-80`; document env pattern (`PROJ-78`)
- Owner: Nikitha

### Blocker 5 - Member availability (classes / work)

- Date logged: 2026-06-11
- Impact: Two members heavily committed to other classes; one member limited by paid work — reduced parallel capacity
- Action taken: Rebalance tasks at Wednesday sync; smaller Jira tasks for overloaded members
- Owner: Owen (coordination)

### Blocker 6 - Presentation slides not done until Thu Jun 25 night

- Date logged: 2026-06-25
- Impact: Busy week left no bandwidth to finish slides until Thursday night; no Wed/Thu practice; Friday morning cram before design review
- Action taken: Design review still delivered Jun 26; defer remaining build items to Jul 3; add Sprint 3 action for earlier slide draft
- Owner: Owen (`PROJ-58`, `PROJ-87`)

## Next Sprint Handoff Rules

When listing next sprint tasks:

- Include task owner
- Include handoff target person (if any)
- Include handoff timing (example: "handoff on Wednesday sync" or "handoff after PR is approved")

## Next Sprint Actions (Minimum 3) — Sprint 3 (PROJ-83)

1. **Gateway-first rule** — all new API consumers use `http://localhost:8082/api/v1` (local) or Azure gateway URL (dev); no direct calls to `:8080` / `:8081` / `:8083` from browser or Postman  
   - Handoff: Shiyun → team at Sprint 3 kickoff
2. **Complete Azure dev deploy** — gateway public URL + all five services healthy  
   - Handoff: Nikitha by Wednesday sync
3. **Stabilize frontend merge** — admin + public pages wired via gateway only  
   - Handoff: Owen after PR approval
4. **Cap design-review / ceremony prep** — slide draft due by **Monday** of presentation week; one online rehearsal once deck exists (not night-before cram)  
   - Handoff: Owen in Sprint 3 planning
5. **Account for capacity in sprint planning** — note class/work limits when sizing tasks; confirm in-person Friday before scheduling  
   - Handoff: Wednesday sync

## Sprint 2 Risk Log

### 1) Client communication delay — slow to no responses

- Impact: Erin/Sandra responses are very slow or absent; requirement and scope confirmations stall
- Mitigation: Timebox client wait time; document assumptions; proceed on confirmed architecture; flag Erin only when Sandra timeline is at risk
- Owner: Owen
- Related: `PROJ-57`, `PROJ-58`

### 2) Project timeline is short (8 weeks total)

- Impact: Scope can exceed available sprint time; extra microservices replan week reduced build buffer
- Mitigation: Keep MVP scope tight; defer admin CRUD UI, payments, and polish to Sprint 3+
- Owner: Team
- Related: `PROJ-57`

### 3) PR/merge process under higher integration load

- Impact: More services and frontend branch increase merge conflicts and review delays
- Mitigation: Smaller PRs per service; Owen merges after approval; document handoffs in Jira
- Owner: Team
- Related: `PROJ-76`

### 4) Deployment workload heavier than expected

- Impact: Azure dev deploy only **partial** — not full five-service stack on public gateway URL yet
- Mitigation: Nikitha completes remaining App Services and app settings; follow `docs/devops/dev-env-vars.md`
- Owner: Nikitha
- Related: `PROJ-77`, `PROJ-78`, `PROJ-80`

### 5) Architecture started monolith-style — no API gateway

- Impact: Team built from `artwork-service` first; frontend and tests hit service ports directly; commission, auth, and routing added later; ~1 week Jira replan
- Mitigation: Gateway (`:8082`) is the **only** public API for browser/Postman; `NEXT_PUBLIC_API_URL` points at gateway; lock diagram in `agents/architecture.md`
- Owner: Shiyun
- Related: `PROJ-71`, `PROJ-113`, `PROJ-76`, `PROJ-77`

### 6) Frontend integration fell behind build sprint

- Impact: Portfolio, commission form, and admin UI lagged backend; Owen ↔ Anagha role swap required
- Mitigation: Name explicit frontend owner each sprint; wire demo-critical paths to gateway first
- Owner: Owen
- Related: `PROJ-59`, `PROJ-60`, `PROJ-61`, `PROJ-62`, `PROJ-63`

### 7) Design review consumed disproportionate sprint capacity

- Impact: Jun 26 design review ate large share of team time. Slides not finished until **Thu Jun 25 night** (busy week) → no Wed/Thu practice → **Fri Jun 26 AM cram**. Integration and Azure work slipped to Jul 3
- Mitigation: Start slides earlier; draft deck due Monday of presentation week; one online rehearsal once slides exist; reuse demo script (`PROJ-87`)
- Owner: Owen
- Related: `PROJ-58`, `PROJ-87`, `PROJ-88`

### 8) Team capacity — classes and work commitments

- Impact: Two members heavily committed to other classes; one limited by paid work; no bandwidth to finish slides until Thursday night
- Mitigation: Rebalance at Wednesday sync; smaller Jira tasks; protect slide/demo time in sprint plan before due date
- Owner: Team (coordination: Owen)
- Related: `PROJ-57`, `PROJ-81`, `PROJ-58`

### 9) Meeting gaps — no in-person Friday; late slide delivery blocked practice

- Impact: Jul 3 week — no in-person Friday sync. Design review week — slides incomplete until Thu night blocked Wed/Thu rehearsal
- Mitigation: Async slide edits in shared doc; mandatory online rehearsal once deck is ready; document handoffs in Jira when live syncs fail
- Owner: Owen
- Related: `PROJ-57`, `PROJ-81`, `PROJ-58`

### 10) Customer review system — scope confirmed (Sprint 5)

- **Decision:** **Yes** — customer-submitted reviews on About page (**Sprint 5 PROJ-364–420**, required scope).
- **Rules:** Only **registered customers** (CUSTOMER JWT) may submit. Reviews are for **commissions they received** or **shop pieces they purchased**.
- Status: **Closed** — carried from Sprint 1; scheduled Sprint 5

### 11) Commission request destination — team decision (email notify TBD)

- **Team decision:** Commissions persist in PostgreSQL (`commission_requests` in `commission_db`) with admin inbox in commission-service.
- **Still open with client:** Whether Sandra wants email notification on submit in addition to DB (defer full notify to Sprint 3 `PROJ-164`).
- Mitigation: Proceed with DB + admin panel; stub/logging notification until client confirms
- Owner: Owen (client confirm) · Shiyun (API)
- Related: `PROJ-71`, `PROJ-61`, `PROJ-164`
- Status: **Partially closed** — DB path implemented; email path unconfirmed

## Open client discovery items

| Question | Ask Erin/Sandra | Team assumption until confirmed |
|----------|-----------------|--------------------------------|
| Commission email on submit? | Email / DB only / both | **DB primary**; admin inbox; email notify deferred to Sprint 3 |
| Client response cadence | Weekly Q&A window? | Proceed on documented assumptions; Owen flags blockers via Erin |

## Risk Log Update History

- 2026-06-11: Updated in Wednesday mid-sprint sync (PROJ-81) — gateway replan, frontend lag, Azure partial, capacity
- 2026-06-25: Updated in Wednesday sync before design review (PROJ-82) — slides/practice risk, design review prep
- 2026-06-26: Sprint 2 retro — design review delivered; Sprint 3 actions recorded; build close extended to Jul 3
- 2026-07-03: Final Sprint 2 risk log pass — integration tests and remaining frontend items closed

## Sprint 1 risks closed in Sprint 2

| Sprint 1 risk | Sprint 2 disposition |
|---------------|---------------------|
| #6 Work is still planning-heavy | **Closed** — Sprint 2 is build phase |
| #8 Customer reviews | **Closed** — Sprint 5 scope confirmed |
| #9 Commission destination | **Partially closed** — see risk 11 above |

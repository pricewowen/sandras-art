# Sprint 3 - Kickoff, Meetings, Retro, and Risk Log

> **Mid Sprint 4 note (2026-07-20):** `order-service` code and CD (`azure-deploy.yml`) exist; Azure Canada Central deploys include order-service. **Admin AI assist** remains open / not implemented. Historical Sprint 3 narrative below is unchanged.

## Description

This file tracks Sprint 3 project coordination work (PROJ-132, PROJ-133, PROJ-134, PROJ-135, PROJ-136):

- Kickoff completed on Jun 26 (in-person)
- Mid-sprint coordination via Teams text chat (formal Wednesday syncs hard to schedule)
- Risk log update checkpoints around Jul 2 and Jul 9 (async)
- Brief Friday in-person check-ins through the sprint
- Build-phase retro before Sprint 4
- Risk log updates with mitigation plans

## Team Process

- Formal Wednesday online syncs were difficult to schedule this sprint
- Continuous coordination happens in **Teams text chat** — Owen posts Sprint goal and vision; teammates respond
- Brief in-person check-ins happen every Friday when schedules allow; no member raised blockers in those check-ins
- Teammates take turns adding sprints and issues in Jira (better task delegation)
- **Anagha** owns most backend work
- Team members open pull requests when their task is done
- Owen merges pull requests after review/approval
- If work is handed off to another person, the task must say when the handoff happens

## Acceptance Criteria

- [x] Kickoff completed Jun 26
- [x] Blockers documented in Jira or risk log for mid-sprint checkpoint
- [x] Retro notes captured in this file (source of truth for Sprint 3 retro)
- [x] At least 3 actions listed for Sprint 4
- [x] Risk log has at least 5 risks, each with mitigation
- [x] Risk log updated around Jul 2 checkpoint (async / Teams)
- [x] Risk log updated around Jul 9 checkpoint (async / Teams)

## Meeting Records

### Kickoff Meeting (PROJ-133)

- Date: 2026-06-26
- Result: Completed (in-person)
- Main outcome: Team aligned on Sprint 3 goals — admin panel (dashboard, upload/edit/delete artwork, commission inbox with reply and status)
- Sprint goal communicated: Deliver protected admin flows via gateway so Sandra can manage portfolio and commission requests

### Mid-Sprint Coordination — Risk Log Checkpoint (PROJ-134 / PROJ-135)

- Date window: ~2026-07-02
- Format: Teams text chat (no formal Wednesday meeting)
- Purpose: Confirm progress, document blockers, maintain risk log
- Requirement: Any blocker must be logged in Jira or this risk log
- Notes: Owen continued clear Sprint goal/vision posts; teammates responding in chat

### Risk Log Maintenance Checkpoint (PROJ-135)

- Date window: ~2026-07-09
- Format: Teams text chat (no formal Wednesday meeting that week)
- Purpose: Second risk log pass before Sprint 3 close
- Requirement: At least 5 active risks with mitigation documented
- Notes: Scheduling full-team live meetings remained difficult; Friday briefs continued with no issues raised

### Friday In-Person Check-Ins

- Cadence: Brief in-person Fridays through Sprint 3
- Purpose: Quick status and handoffs
- Notes: No blockers communicated by members in these check-ins

### Build-Phase Retrospective (PROJ-136)

- Date: 2026-07-10
- Notes stored in: this file (Sprint 3 build-phase retro)
- Requirement: Capture what worked, what did not, and Sprint 4 actions

#### What worked

- Clear Sprint goal communicated on Jun 26 and reinforced in Teams
- Teammates responsive in chat even when live meetings were scarce
- Taking turns adding Jira sprints/issues improved ownership
- Admin UI delivery (dashboard, artwork CRUD, commission inbox) progressed against Sprint 3 goal

#### What did not

- Hard to find a full-team meeting time for formal Wednesday syncs
- Client communication still limited
- Azure still incomplete for newer services (order-service, clear dev vs prod App Services)
- Instagram feed API unreliable for automatic updates

#### Scope decisions for next sprints

- Drop the **customer review system** entirely
- Redirect **AI** work to **admin automation** (help Sandra with administration tasks), not public review moderation

## Blockers (Documented for Mid-Sprint Checkpoint)

### Blocker 1 - Hard to schedule full-team meetings

- Date logged: 2026-07-02
- Impact: Less live sync; risk of silent blockers
- Action taken: Use Teams chat as primary channel; keep brief Friday in-person check-ins
- Owner: Owen

### Blocker 2 - Client communication still low

- Date logged: 2026-07-02
- Impact: Late scope confirmations; team proceeds on assumptions
- Action taken: Continue on documented architecture; Owen preparing a large update with a **video demo of the entire site UI** for Erin
- Owner: Owen

### Blocker 3 - Azure deploy incomplete for newer services

- Date logged: 2026-07-02
- Impact: `order-service` and clear **dev vs prod** App Services not fully live; demos stay local or partial
- Action taken: Prioritize order-service deploy and env separation in Sprint 4 (Nikitha / devops)
- Owner: Nikitha (coordination: Owen)

### Blocker 4 - Instagram feed API unreliable

- Date logged: 2026-07-09
- Impact: Home Instagram feed may not auto-update from the API
- Action taken: Accept **manual content updates** for MVP if the API stays blocked
- Owner: Jasmeen (feed) · Owen (scope call)

### Blocker 5 - Scope change: drop customer review system

- Date logged: 2026-07-09
- Impact: Sprint 4/5 customer-review stories obsolete; AI plan must change
- Action taken: Document decision; redirect AI to **admin automation**
- Owner: Owen (PM) · Anagha (backend / admin AI)

## Next Sprint Handoff Rules

When listing next sprint tasks:

- Include task owner
- Include handoff target person (if any)
- Include handoff timing (example: "handoff on Teams sync" or "handoff after PR is approved")

## Next Sprint Actions (Minimum 3) — Sprint 4 (PROJ-136)

1. **Public site polish + Erin video update** — finish About/Contact/home polish already in flight; record and send a video demo of the site UI to Erin  
   - Handoff: Owen → Erin via email after recording
2. **Deploy order-service and clarify dev vs prod App Services** — get order traffic on gateway and separate environments clearly  
   - Handoff: Nikitha after PR + smoke on gateway
3. **Admin AI assist instead of customer reviews** — design/stub AI for administration automation (not public review moderation)  
   - Handoff: Anagha → Owen confirms acceptance criteria at next Teams sync
4. **Instagram MVP path** — document manual update process if the API remains blocked  
   - Handoff: Jasmeen → Owen signs off MVP wording
5. **Technical review backend** — Anagha prepares and delivers the backend walkthrough (services, gateway, key APIs)  
   - Handoff: Anagha → Owen for overall deck timing by Jul 24

## Sprint 3 Risk Log

### 1) One-week Sprint 5 before Jul 31 deadline

- Impact: Entire project must be done by Jul 31; Sprint 5 is only one week — no room for new features late
- Mitigation: Cut scope hard; Sprint 5 is handover, demo, and submission only
- Owner: Team (coordination: Owen)
- Related: `PROJ-132`

### 2) Shiyun (Sherry) absent from technical review

- Impact: One member down for technical review while backend remains critical
- Mitigation: **Anagha** presents and owns the backend section of technical review (she leads most backend now)
- Owner: Anagha
- Related: `PROJ-132`

### 3) Client communication delay — still limited responses

- Impact: Erin/Sandra responses remain slow; confirmations stall
- Mitigation: Proceed on documented assumptions; Owen sends a large update with a full site UI **video demo**
- Owner: Owen
- Related: `PROJ-132`, `PROJ-137`

### 4) Order-service and dev vs prod App Service gap

- Impact: Incomplete cloud story for orders and environment separation; demos and QA stay fragile
- Mitigation: Sprint 4 devops priority — deploy order-service and clarify/fix up dev vs prod App Services
- Owner: Nikitha
- Related: `PROJ-212`, `PROJ-349`
- Status: **Partially closed (mid Sprint 4)** — `order-service` code + CD deploy path exist on Azure Canada Central; clear dev vs prod App Service separation may still need hardening

### 5) Instagram feed API unreliable

- Impact: Automatic home feed updates may fail
- Mitigation: Manual feed content updates for MVP if API access stays blocked
- Owner: Jasmeen · Owen
- Related: `PROJ-301`

### 6) Customer reviews cancelled — AI redirected to admin

- Impact: Prior Sprint 4/5 review UI and API stories no longer apply; avoid building obsolete work
- Mitigation: Update Jira/scope docs; build **admin AI assist** for administration tasks instead of public review moderation
- Owner: Owen (PM) · Anagha (backend)
- Related: former review stories (e.g. `PROJ-369`, `PROJ-370`, `PROJ-373`)
- Status: **Reviews cancelled (closed)**; **admin AI assist still open** — not implemented as of mid Sprint 4 (2026-07-20)

### 7) Team capacity — classes and work commitments

- Impact: Hard to align live meeting times; parallel capacity stays uneven
- Mitigation: Prefer Teams chat + Friday briefs; smaller Jira tasks; take turns owning sprint board updates
- Owner: Team (coordination: Owen)
- Related: `PROJ-132`

### 8) Hard to schedule formal Wednesday syncs

- Impact: Less structured live rebalancing of work
- Mitigation: Async risk-log checkpoints (~Jul 2, ~Jul 9); continuous Teams updates; Friday in-person briefs
- Owner: Owen
- Related: `PROJ-134`, `PROJ-135`

## Open client discovery items

Canonical list for Erin/Sandra handoff: [`docs/client/open-questions.md`](../client/open-questions.md). Snapshot at Sprint 3 close:

| Question | Ask Erin/Sandra | Team assumption until confirmed |
|----------|-----------------|--------------------------------|
| Feedback on site UI after video demo | Watch Owen’s video update | Proceed on current UI; adjust only if Erin flags blockers |
| Instagram posting ownership | Who updates feed content if API fails? | Manual updates acceptable for MVP |
| Admin AI assist priorities | Which admin tasks to automate first? | Draft stub under Anagha; confirm with Owen before large build |

## Risk Log Update History

- 2026-06-26: Kickoff (PROJ-133) — Sprint 3 admin goal aligned in person
- 2026-07-02: Async mid-sprint checkpoint (PROJ-134 / PROJ-135) — meeting scarcity, client silence, Azure gaps
- 2026-07-09: Async risk log pass (PROJ-135) — Instagram API, reviews→admin AI decision
- 2026-07-10: Sprint 3 retro (PROJ-136) — Sprint 4 actions recorded; Anagha owns technical review backend
- 2026-07-20: Mid Sprint 4 note — order-service code/CD on Azure; admin AI still open

## Sprint 2 risks closed or changed in Sprint 3

| Sprint 2 risk | Sprint 3 disposition |
|---------------|---------------------|
| #10 Customer review system — Sprint 5 confirmed | **Changed** — customer reviews **dropped**; AI moved to admin automation (**still not built** mid-S4) |
| #4 / Azure incomplete | **Partially closed mid-S4** — order-service code + CD exist; env separation may still need work |
| #1 Client communication delay | **Still open** — mitigated with planned Erin video update |

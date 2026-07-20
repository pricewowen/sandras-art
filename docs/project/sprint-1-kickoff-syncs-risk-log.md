# Sprint 1 - Kickoff, Meetings, Retro, and Risk Log

> **Superseded (scope):** Risk **#8 Customer review system** and the reviews assumption below were later **cancelled**. See [sprint-3-kickoff-syncs-risk-log.md](sprint-3-kickoff-syncs-risk-log.md) — reviews dropped; AI redirected to **admin assist**. Historical Sprint 1 narrative below is unchanged.

## Description

This file tracks Sprint 1 project coordination work:

- Kickoff completed on May 22
- Team meetings and follow-ups
- Retro before build sprint
- Risk log updates with mitigation plans

## Team Process

- Online team meetings happen every Wednesday
- In-person team meetings happen every Friday
- Team members open pull requests when their task is done
- Owen merges pull requests after review/approval
- If work is handed off to another person, the task must say when the handoff happens

## Acceptance Criteria

- [x] Kickoff completed May 22
- [x] Blockers documented in Jira or risk log before May 27 sync
- [x] Retro notes added in `Meeting-Notes`
- [x] At least 3 actions listed for next sprint
- [x] Risk log has at least 5 risks, each with mitigation
- [x] Risk log updated after May 27 sync
- [x] Risk log updated after Jun 3 sync
- [x] Risk log updated after Jun 5 sync (Sprint 1 close)

## Meeting Records

### Kickoff Meeting

- Date: 2026-05-22
- Result: Completed
- Main outcome: Team aligned on scope and next steps

### Wednesday Online Sync

- Date: 2026-05-27
- Purpose: Share progress, identify blockers, and rebalance work
- Requirement: Any blocker must be logged in Jira or risk log

### Friday In-Person Meeting

- Date: 2026-05-30
- Purpose: Review active work, handoffs, and sprint coordination
- Requirement: Confirm who owns each task going into next week

## Blockers (Documented Before May 27 Sync)

### Blocker 1 - Client answers pending

- Date logged: 2026-05-27
- Impact: Requirement clarity delayed implementation decisions
- Action taken: Logged in risk log and moved team to confirmed planning/implementation tasks
- Owner: Owen

### Blocker 2 - PR/merge process not finalized

- Date logged: 2026-05-27
- Impact: Risk of delays and unclear approval flow
- Action taken: Added next sprint action to finalize review and merge process
- Owner: Team (final merge owner: Owen)

### Retro Before Build Sprint

- Date: 2026-06-03
- Notes stored in: `Meeting-Notes`
- Requirement: Capture what worked, what did not, and next sprint actions

## Next Sprint Handoff Rules

When listing next sprint tasks:

- Include task owner
- Include handoff target person (if any)
- Include handoff timing (example: "handoff on Wednesday sync" or "handoff after PR is approved")

## Next Sprint Actions (Minimum 3)

1. Finalize PR/merge workflow and reviewer order by Wednesday meeting  
   - Handoff: to Owen for final merge process sign-off on Friday
2. Start implementation on confirmed requirements while client answers are pending  
   - Handoff: to integration owner after PR approval
3. Review and rebalance workload for deployment tasks  
   - Handoff: at Wednesday sync if a member is overloaded

## Sprint 1 Risk Log

### 1) Client contact tasks have low value right now

- Impact: Time can be wasted waiting for response
- Mitigation: Timebox follow-up work and switch to internal tasks
- Owner: Owen
- Related: `PROJ-12`

### 2) Merging and pull requests are not clear enough

- Impact: Delays, confusion, and inconsistent approvals
- Mitigation: Team defines PR rules; Owen merges after approval
- Owner: Team
- Related: `PROJ-14`

### 3) Project timeline is short (8 weeks total)

- Impact: Scope can exceed available sprint time
- Mitigation: Keep MVP scope tight and defer lower-value features
- Owner: Team
- Related: `PROJ-12`, `PROJ-15`

### 4) Client communication delay

- Impact: Requirements stay unclear and work can slip
- Mitigation: Track assumptions and proceed on confirmed items
- Owner: Owen
- Related: `PROJ-12`

### 5) No direct client access yet

- Impact: One-contact bottleneck slows decisions
- Mitigation: Request direct access or fixed Q&A windows
- Owner: Owen
- Related: `PROJ-12`

### 6) Work is still planning-heavy

- Impact: Less time left for build and testing
- Mitigation: Build confirmed work in parallel with planning
- Owner: Team
- Related: `PROJ-14`

### 7) Deployment workload may be heavier than expected

- Impact: Overload and late integration work
- Mitigation: Break deployment into smaller tasks and reassign during syncs
- Owner: Team
- Related: `PROJ-15`

### 8) Customer review system — scope confirmed (Sprint 5)

- **Decision:** **Yes** — customer-submitted reviews on About page (**Sprint 5 PROJ-364–420**, required scope).
- **Rules:** Only **registered customers** (CUSTOMER JWT) may submit. Reviews are for **commissions they received** or **shop pieces they purchased**. Public table shows **First L.**, **1–5 stars**, **date**, review text, and type.
- **Data:** `customer_reviews` table (`PROJ-367`); API `PROJ-368`; UI `PROJ-369–370`; **AI review moderation** `PROJ-371` (**only AI feature**).
- Status: **Closed** — scheduled Sprint 5 (Jul 24 – Jul 31)

### 9) Commission request destination — database vs email vs other

- **Open question for Erin/Sandra:** When a customer submits a commission request, does it go into the **database**, **email**, **both**, or **somewhere else**?
- Impact: Team is building toward PostgreSQL persistence (`commission_requests` in `commission_db`) and admin inbox; email-only or hybrid flow would change API, notifications, and PROJ-15 documentation
- Mitigation: Owen to confirm via `PROJ-14` compile doc / MVP scope sign-off; until confirmed, treat **database as primary** with optional email notification in Sprint 2+ (`PROJ-TBD`)
- Owner: Owen (confirm) · Jasmeen (document in `docs/database/` once answered)
- Related: `PROJ-6`, `PROJ-14`, `PROJ-15`, `PROJ-71`
- Status: **Open** — logged 2026-06-05

## Open client discovery items (tracked as risks 8–9)

| Question | Ask Erin/Sandra | Team assumption until confirmed |
|----------|-----------------|--------------------------------|
| Customer review system for MVP? | Yes / No / Later | **Yes — Sprint 5 (PROJ-364–420)** |
| Commission submission destination? | DB / email / both / other | **PostgreSQL** (`commission_requests` in commission-service) + admin panel; email notify TBD |

## Risk Log Update History

- 2026-05-27: Updated in Wednesday online sync
- 2026-05-30: Updated in Friday planning follow-up
- 2026-06-01: Tuesday update pushed to main
- 2026-06-03: Updated after Wednesday sync / retro prep
- 2026-06-05: Sprint 1 close — added risks 8–9 (customer reviews, commission storage); Jun 3 sync checkbox closed
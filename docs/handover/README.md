# Documents for Sandra and Erin

**Status:** Client handover is complete (August 2026). Walkthrough, admin guide, and handover package were delivered to Erin and Sandra. Remaining items are post-handover maintenance, not blockers.

These notes explain how Sandra’s website works from a business point of view. They cover managing art, handling commission requests, and how payments work.

| Document | Format | What it covers |
|----------|--------|----------------|
| [Admin guide for Sandra](admin-guide.docx) | Word | Full Admin + Super admin desk guide (PROJ-406) — primary handover deliverable |
| [MVP feature list](feature-list.md) | Markdown | What is in the first release (public site + admin) |
| [Content deadlines](content-deadlines.md) | Markdown | Pre-handover content checklist (historical reference) |
| [How the site is managed and how commissions are stored](custom-admin-and-commission-storage.md) | Markdown | Why we built a custom admin area, and where commission requests go |
| [Open questions (archived at handover)](open-questions.md) | Markdown | Pre-handover assumptions; reopen only if Sandra/Erin want to revisit a topic |
| [Paying online](payments-overview.md) | Markdown | Who handles card payments and who pays the card fees |

Primary client-facing deliverable is the Word admin guide. Markdown files below are supporting reference; update dates when content changes, not handover status.

To rebuild the admin guide after editing the script:

```text
python docs/handover/_build_admin_guide.py
```

# Documents for Sandra and Erin

These notes explain how Sandra’s website works from a business point of view. They cover managing art, handling commission requests, and how payments work.

| Document | Format | What it covers |
|----------|--------|----------------|
| [Admin guide for Sandra](admin-guide.docx) | Word | Full Admin + Super admin desk guide with screenshot placeholders (PROJ-406) |
| [MVP feature list](feature-list.md) | Markdown | What is in the first release (public site + admin) |
| [Content deadlines](content-deadlines.md) | Markdown | What we need from Sandra/Erin and by when |
| [How the site is managed and how commissions are stored](custom-admin-and-commission-storage.md) | Markdown | Why we built a custom admin area, and where commission requests go |
| [Questions we’d still like your input on](open-questions.md) | Markdown | Open items waiting on a quick confirmation from Erin or Sandra |
| [Paying online](payments-overview.md) | Markdown | Who handles card payments and who pays the card fees |

Client-facing handover for Sprint 5 is written as **Word (.docx)** in simple language. Older notes above may still be Markdown until we convert them.

To rebuild the admin guide after editing the script:

```text
python docs/handover/_build_admin_guide.py
```

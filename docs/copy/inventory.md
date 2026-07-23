# Site copy inventory

Living inventory of static user-facing copy for Sandra Armstrong.

**Files in this folder**

| File | Purpose |
|------|---------|
| [`copy-inventory.xlsx`](copy-inventory.xlsx) | Excel view (column widths fit content). Prefer this for review |
| [`copy-inventory.csv`](copy-inventory.csv) | Same data for git diffs and tools |
| [`best-practices.md`](best-practices.md) | Voice, length, SEO, and pronoun rules |
| [`inventory.md`](inventory.md) | This file. How to maintain the inventory |
| [`sync-xlsx.py`](sync-xlsx.py) | Rebuilds the `.xlsx` from the `.csv` with autofit columns |

Open [`copy-inventory.xlsx`](copy-inventory.xlsx) in Excel or Google Sheets. Every row has **Current copy** and a proposed **Improved copy**.

- **Status `Approved`:** Improved differs from Current. Review and accept or edit.
- **Status `Keep`:** Improved matches Current (already aligned with the rules).
- After you accept a rewrite in code, set **Status** to `Implemented`.

Write new copy against [`best-practices.md`](best-practices.md).

After editing the CSV, refresh Excel widths:

```bash
python docs/copy/sync-xlsx.py
```

## Columns

| Column | Purpose |
|--------|---------|
| ID | Stable row id (`CUST-HOME-001`, `EMAIL-AUTH-002`). Do not recycle ids. |
| Surface | `Customer UI` \| `Admin UI` \| `Email` \| `API message` \| `SEO metadata` |
| Page / route | Route or area (`/commission`, `auth-service emails`) |
| Title | Short label for the string (e.g. `Commission page lede`) |
| Element type | `Page title` \| `Lede` \| `Subheading` \| `Button` \| `Label` \| `Hint` \| `Placeholder` \| `Success` \| `Error` \| `Empty state` \| `Nav` \| `Body` \| `Option` \| `Email subject` \| `Email body` \| `Metadata title` \| `Metadata description` \| `Other` |
| Current copy | Exact text live in the product |
| Improved copy | Proposed rewrite (blank until reviewed) |
| File path | Source file relative to repo root |
| Notes | Voice, parallel naming, shared usage |
| Status | `Keep` \| `Needs rewrite` \| `Approved` \| `Implemented` |

## What belongs in the inventory

Include:

- Page titles, ledes, CTAs, form labels/hints/placeholders
- Success, error, and empty-state copy
- Nav and footer labels
- Transactional email subjects and key body lines
- User-visible API / client fallback messages
- SEO `title` / `description` metadata

Exclude:

- Full Privacy / Terms article bodies (ledes only)
- Dynamic API content (artwork titles, order line items, names)
- Pure accessibility labels and image alt text (unless also on-screen copy)
- Code comments and logs

## Keep the CSV in sync

Whenever you change user-facing copy in the site or emails:

1. Find the matching row by **File path** and **Current copy** (or **ID**).
2. Update **Current copy** to the new live text.
3. If the change came from an approved rewrite, set **Status** to `Implemented` and clear or keep **Improved copy** as the new baseline.
4. If you add a new string, append a new row with a new **ID** (same prefix family, next free number). Leave **Improved copy** blank. Set **Status** to `Needs rewrite` or `Keep`.
5. If you remove a string from the product, delete its row or note `Removed` in **Notes** and drop it in the next cleanup pass.
6. Do not paste JSX/HTML into **Current copy**. One visible string per row.
7. Follow [`best-practices.md`](best-practices.md) for voice, length, and SEO.
8. **No em dashes (`—`) and no semicolons (`;`)** in user-facing copy. Use periods or a short new sentence instead.
9. If you changed the CSV, run `python docs/copy/sync-xlsx.py` so `copy-inventory.xlsx` stays in sync with fit-to-content column widths.

### ID prefixes

| Prefix | Area |
|--------|------|
| `CUST-*` | Customer UI |
| `ADMIN-*` | Admin desk UI |
| `EMAIL-AUTH-*` / `EMAIL-COMM-*` | Transactional emails |
| `API-*` | API / client messages |
| `SEO-*` | Metadata |

## Cursor agent

Project rule [`.cursor/rules/copy-inventory.mdc`](../../.cursor/rules/copy-inventory.mdc) tells the agent to update the CSV in the same change set whenever site copy is edited.

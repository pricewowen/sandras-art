# Copy docs

| Doc | Purpose |
|-----|---------|
| [copy-inventory.xlsx](copy-inventory.xlsx) | Excel inventory (columns fit content) |
| [copy-inventory.csv](copy-inventory.csv) | Same data for git / tools |
| [inventory.md](inventory.md) | How to maintain the inventory |
| [best-practices.md](best-practices.md) | Voice, **length targets by section**, pronouns, SEO, punctuation rules |
| [sync-xlsx.py](sync-xlsx.py) | Rebuild `.xlsx` from `.csv` with autofit widths |

**Hard rules for product copy:** no em dashes (`—`), no semicolons (`;`), parallel length for similar sections (±20%). See length tables in [best-practices.md](best-practices.md).

After CSV edits: `python docs/copy/sync-xlsx.py`

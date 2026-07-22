# Field limits matrix (FE / API / DB)

Single source of truth on the frontend: [`apps/frontend/src/lib/validation/fieldLimits.ts`](../../apps/frontend/src/lib/validation/fieldLimits.ts).

Rule: **UI `maxLength` = API `@Size` = DB column** for shared editable fields.

## Identity & contact

| Field | FE | API | DB | Notes |
|-------|----|-----|-----|-------|
| firstName / lastName | 100 + name charset | `@Size(100)` + `@Pattern` letters/spaces/`-`/`'` | `VARCHAR(100)` | Auth already 100; commission/order raised in V15/V6 |
| email | 254 | `@Email` + `@Size(254)` | `VARCHAR(254)` | RFC practical max |
| phone | display 14 / store 20 | `@Size(20)` | `VARCHAR(20)` | NA mask `(403) 555-1122` |
| password (plaintext, new) | 8–72 + upper + digit + symbol | `@Size` + `@Pattern` | n/a | Composition on **new** passwords only; login accepts existing |
| password_hash | n/a | n/a | `VARCHAR(255)` | Stores bcrypt digest — **cannot** enforce composition in DB |

## Canadian address

| Field | FE | API | DB | Notes |
|-------|----|-----|-----|-------|
| city | 100 | `@Size(100)` | `VARCHAR(100)` | Same on commission + order |
| province | 2 (ISO code) | `@Size(2)` + CA allowlist | `VARCHAR(2)` | e.g. `AB`; seed `Alberta` → `AB` (commission V15) |
| postalCode | 7 (`A1A 1A1`) | optional `@Size(7)` + CA pattern; service normalizes | `shop_orders.postal_code VARCHAR(7)` | Order V6; optional until shipping UI requires it |

## Long text & money

| Field | FE | API | DB | Notes |
|-------|----|-----|-----|-------|
| description / prefs / admin reply | max 2000 | `@Size(2000)` | `VARCHAR(2000)` | Commission description also **min 20** + DB `CHECK` |
| price | `.` decimal only | `@Digits(integer=8, fraction=2)` | `NUMERIC(10,2)` | No locale commas |

## Dates

| Field | Rule |
|-------|------|
| All date inputs / API strings | ISO **`yyyy-MM-dd`** only (`type="date"` + API pattern/parse) |

## Dimensions (commission = artwork)

| Rule | Value |
|------|--------|
| shape | `rectangle` \| `circle` |
| dimUnit | `in` \| `cm` \| `ft` |
| width / height / diameter | max **10** chars each |
| dimensions (display) | `VARCHAR(100)` via shared formatter (`24 × 36 in` / `Ø 48 in`) |

Commission: structured columns added in V15. Artwork dim parts capped 40→10 in V21.

## File uploads (commission references = artwork catalog)

| Rule | Value |
|------|--------|
| MIME | PNG / JPEG only |
| Max size | 10 MB |
| Max files | 5 |
| Pixels | min **800×600**, max **1920×1080** (either orientation) |

## Migrations

- `commission-service` **V15** — names 100, text 2000, province codes, dims, description CHECK
- `order-service` **V6** — names 100, `postal_code`
- `artwork-service` **V21** — description 2000, dim parts 10
- `auth-service` — no name migration (already 100)

## Intentional non-mismatches

- Customer has no phone column; admin/commission/order do
- Order vs commission status enums differ by domain
- `password_hash` length is independent of password input max

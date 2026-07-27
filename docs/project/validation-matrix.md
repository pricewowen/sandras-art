# Validation matrix (FE / API / DB)

Short reference for the cleanup+bug pass. Complements [`docs/api/field-limits.md`](../api/field-limits.md), which is the canonical size/length matrix. This file focuses on **intentional splits and asymmetries** that look like bugs at first glance but are deliberate, plus the ones that were actual bugs and got fixed in this pass.

## Name

| Layer | Rule |
|-------|------|
| FE | `validatePersonName` — trims, collapses whitespace, blocks leading/trailing punctuation (`apps/frontend/src/lib/validation/name.ts`) |
| API | `@NotBlank @Size(max=100) @Pattern(NAME_PATTERN)` on auth/commission DTOs; `PersonNames.normalize()` applied in setters |
| DB | `VARCHAR(100)` |

FE and Java `PersonNames` normalization were aligned in chunk 3 of this pass (same trim/collapse behavior on both sides).

## Email

| Layer | Rule |
|-------|------|
| FE | `isValidEmail` + `FieldLimits.email` (254) |
| API | `@Email @NotBlank @Size(max=254)` |
| DB | `VARCHAR(254)` |

No intentional splits.

## Phone

| Layer | Rule |
|-------|------|
| FE (account settings, commission form) | Optional but must be a complete 10-digit NA number when present (`isCompletePhoneNumber`) |
| FE (admin staff create) | **Required** + complete 10-digit number (fixed in this pass — previously only checked non-empty + max length, no shape check) |
| API | `@Size(max=20)` only, no `@Pattern`, on all phone DTOs (`CreateAdminRequest`, `UpdateAdminRequest`, `UpdateProfileRequest`, `UpdateCustomerAdminRequest`, `CommissionRequest`) |
| DB | `VARCHAR(20)` |

**Intentional split:** the API stores the FE-formatted display string (`(403) 555-1122`, 14 chars) rather than raw digits, so a backend digit-count `@Pattern` would have to accept punctuation too. Since every phone DTO across auth-service is consistently `@Size`-only today, we left the API as-is rather than adding a one-off pattern to just `CreateAdminRequest` — the FE gate is the meaningful one since it's the only entry point for phone input. Revisit if a public API client bypasses the FE form.

## Password — register vs login

| Layer | Register / staff create | Login |
|-------|--------------------------|-------|
| FE | Min 8, max 72, requires 1 uppercase + 1 digit + 1 symbol (`passwordMeetsRequirements`) | **Non-empty + max 72 only** (fixed in this pass — previously also required min 8, which could reject legitimate existing passwords) |
| API | `@Size(min=8,max=72)` + `@Pattern` composition rule (`RegisterRequest.PASSWORD_PATTERN`) | `@NotBlank @Size(max=72)` — **no minimum, no composition** |
| DB | `password_hash VARCHAR(255)` (bcrypt digest, independent of plaintext length) | same |

**Why the split is intentional:** composition rules only make sense when a password is being *set*. Login must accept any password that was valid under whatever rules existed when the account was created (or migrated from bcrypt seed data), so it should not re-validate composition or a minimum length that could be raised later. The FE previously enforced `passwordMin` (8) on login, which mismatched the API contract and could reject valid stored passwords. Now FE login mirrors the API: non-empty, capped at 72.

## Commission attachments (3) vs artwork images (5)

| Layer | Commission reference photos | Artwork gallery images |
|-------|------------------------------|--------------------------|
| FE | `commissionFieldMaxLength.attachments = 3` | `artworkFieldMaxLength.images = FieldLimits.attachments = 5` |
| API | `ReferenceImageConstraints.MAX_FILES = 3`, enforced in `CommissionService` | **No count cap.** `ArtworkImageConstraints` only checks size/dimensions/MIME; `ArtworkService.rebuildGallery` doesn't reject over-5 uploads |
| DB | n/a (files live in blob storage; DB stores URLs) | n/a |

**Intentional split:** commission reference photos are a lightweight "show me what you mean" upload during intake, capped low to keep public form submissions small; the artwork catalog gallery is a curated product listing and allows more images. This is deliberate, not a bug.

**Known gap (not fixed in this pass, tracked as follow-up):** the artwork "5 images" limit is FE-only. There's no server-side count guard in `artwork-service`, so a direct API call could upload more than 5 images per artwork. See `docs/project/cleanup-bug-pass-followups.md`.

**Stale comment:** `apps/commission-service/src/main/resources/application.properties` has a comment reading `# Reference uploads (up to 5 × 10 MB)` next to the multipart size config — the actual count cap is 3 (`ReferenceImageConstraints.MAX_FILES`). The comment describes multipart headroom, not the enforced count; worth rewording in a future pass to avoid confusion.

## Address `city` — removed, not a live field

`city` was dropped from all three services that once had it:

- `auth-service` — `V18__drop_legacy_address_columns.sql`
- `commission-service` — `V25__drop_legacy_location_columns.sql`
- `order-service` — `V14__drop_legacy_shipping_columns.sql`

Current FE forms (`AccountSettingsView`, `CommissionForm`) only collect `addressLine1` / `addressLine2` (pickup/dropoff context), no `city`/`province` free-text field. Current DTOs (`RegisterRequest`, `UpdateProfileRequest`, `UpdateCustomerAdminRequest`, `CommissionRequest`) have no `city` field — the Java side is clean.

**Docs/fixtures that still referenced `city` (fixed in this pass):**

- `docs/api/field-limits.md` — dropped the stale `city` row from the address table
- `docs/api/mvp-api-contract.md` — dropped the stale `city` column row from the `commission_requests` schema table
- `docs/design/mvp-site-map.md` — updated commission field list copy
- `docs/postman/Sandras-Art-MVP.postman_collection.json` — removed `"city": "Calgary"` from the example commission request body

**Left as-is (intentional, not a zombie):** `docs/database/mvp-database-schema-v0.1.md` is a versioned historical snapshot (filename says `v0.1`) documenting the schema as it was at that milestone. Its `city` references are expected there and shouldn't be "fixed" — it's a point-in-time record, not live documentation.

**Known gap:** `docs/api/mvp-api-contract.md`'s `commission_requests` table is stale well beyond just `city` (e.g. `province VARCHAR(100)` vs the actual `VARCHAR(2)` + CA allowlist, and it's missing `addressLine1`/`addressLine2`/`fulfillmentMethod`/`shape`/`width`/`height`/`diameter`/`dimUnit` columns entirely). A full rewrite of that table is out of scope for this pass — tracked in `docs/project/cleanup-bug-pass-followups.md`.

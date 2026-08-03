# E2E Tests (Playwright)

End-to-end tests for the frontend, run with [Playwright](https://playwright.dev/).
Specs live next to shared helpers under `tests/helpers/`. Prefer those helpers over copy-pasted login or form fill.

## Layout

```
tests/
  helpers/
    auth.ts      # adminSignIn, credential skip helpers
    form.ts      # fillAndTriggerInput
    artwork.ts   # fixture path, fillPortfolioArtworkForm, expectOkMutation
    cleanup.ts   # deleteArtworkViaBrowser (Origin-safe BFF DELETE)
  fixtures/
    test-artwork.jpg
  *.spec.ts
```

Use relative paths (`page.goto('/sign-in')`) so `playwright.config.ts` `baseURL` is the single host. Do not hardcode `http://localhost:3000` in specs.

## Prerequisites

- Node.js 22+
- From `apps/frontend`: `npm install`, then one-time `npx playwright install`

## Required environment variables

Admin-gated tests skip when these are missing:

| Variable | Description |
|----------|-------------|
| `E2E_ADMIN_EMAIL` | Email of a test ADMIN or SUPER_ADMIN account |
| `E2E_ADMIN_PASSWORD` | Password for that account |

Set them in the shell or a local env file (not committed). CI uses GitHub Actions secrets. See `.github/workflows/playwright.yml`.

Playwright `webServer` also needs:

| Variable | Notes |
|----------|--------|
| `INTERNAL_API_URL` | Azure Dev or local gateway `…/api/v1` for the BFF proxy (never prod for mutating E2E) |
| `AUTH_SERVICE_URL` | Auth host used by server-side login (Azure Dev in CI) |
| `JWT_SECRET` | Same secret family as auth-service (CI secret) |
| `INTERNAL_SERVICE_SECRET` | Peer secret (CI secret) |
| `JWT_COOKIE_SECURE` | Set to `false` for `http://localhost` (CI default). Leave unset on real HTTPS Azure so cookies stay Secure. |

## Running tests

From `apps/frontend`:

```bash
npm run test:e2e
npm run test:e2e:ui
npm run test:e2e -- tests/admin-artwork-upload.spec.ts
npx playwright show-report
```

## Fixtures

- `fixtures/test-artwork.jpg` — used by admin upload, ADM CRUD, and commission reference tests. Must be **PNG/JPEG between 800×600 and 1920×1080** (and ≤ 10 MB) or client validation blocks submit.

## Continuous Integration

- `.github/workflows/frontend-ci.yml` — lint / unit / typecheck / build
- `.github/workflows/playwright.yml` — Playwright on **`develop`** (push/PR) and `workflow_dispatch`. Standalone BFF proxies to **Azure Dev** (`DEV_GATEWAY_API_URL` / documented default), not staging or prod. Mutating specs must not run against production.

CI secrets `E2E_ADMIN_*`, `JWT_SECRET`, and `INTERNAL_SERVICE_SECRET` must match **Azure Dev** auth / peer settings.

## Troubleshooting

- **Skipped admin tests** — `E2E_ADMIN_EMAIL` / `E2E_ADMIN_PASSWORD` missing.
- **Login never reaches `/admin/dashboard`** — confirm `JWT_COOKIE_SECURE=false` on HTTP localhost. Secure cookies from a production build otherwise drop. Also confirm admin credentials exist on the **Dev** auth DB.
- **Mutating `/api/v1` returns 403 with empty or CORS-like body** — BFF must not forward browser `Origin` to the Azure gateway. Login works without Origin. Proxy strips Origin/Referer/sec-fetch headers.
- **Register returns 403 with “You do not have permission”** — BFF CSRF Origin/Host mismatch (loopback hosts are normalized).
- **Upload times out waiting for `/admin/works`** — create stays on the form with **Work added**. Click **Back to works**.
- **Edit Save never fires PUT** — wait for title hydration, dirty a plain text field (not only CadPriceInput), then wait until **Save changes** is enabled.
- **Image validation errors** — fixture dimensions out of range.

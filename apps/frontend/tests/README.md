# E2E Tests (Playwright)

This folder contains end-to-end tests for the frontend app, run with [Playwright](https://playwright.dev/).

## Prerequisites

- Node.js 22+
- Dependencies installed: `npm install` (run from `apps/frontend`)
- Playwright browsers installed (one-time setup):

```
npx playwright install
```

## Required environment variables

Some tests (admin login, upload, CRUD) require a real admin login and will be **skipped** if these aren't set:

| Variable | Description |
|----------|-------------|
| `E2E_ADMIN_EMAIL` | Email of a test admin account |
| `E2E_ADMIN_PASSWORD` | Password for the test admin account |

Set these in a `.env` file at `apps/frontend/.env` (not committed to git), or export them in the shell.

In CI, these are GitHub Actions secrets. See `.github/workflows/playwright.yml`.

Playwright’s `webServer` also needs:

| Variable | Notes |
|----------|--------|
| `INTERNAL_API_URL` | Prod/local gateway `…/api/v1` for the BFF proxy |
| `JWT_COOKIE_SECURE` | Set to `false` for `http://localhost` (CI default). Leave unset on real HTTPS Azure so cookies stay Secure. |

## Running tests locally

From `apps/frontend`:

```bash
npx playwright test
npx playwright test tests/admin-artwork-upload.spec.ts
npx playwright test --ui
npx playwright show-report
```

## Fixtures

- `fixtures/test-artwork.jpg` — used by admin upload, ADM CRUD, and commission reference tests. Must be **PNG/JPEG between 800×600 and 1920×1080** (and ≤ 10 MB) or client validation blocks submit.

## Continuous Integration

- `.github/workflows/frontend-ci.yml` — lint / unit / typecheck / build
- `.github/workflows/playwright.yml` — Playwright against the standalone server, proxying to the prod gateway via `INTERNAL_API_URL`

## Troubleshooting

- **Skipped admin tests** — `E2E_ADMIN_EMAIL` / `E2E_ADMIN_PASSWORD` missing.
- **Login never reaches `/admin/dashboard`** — confirm `JWT_COOKIE_SECURE=false` on HTTP localhost; Secure cookies from a production build otherwise drop.
- **Register returns 403** — BFF CSRF Origin/Host mismatch (loopback hosts are normalized). Check response body for `You do not have permission to do that.`
- **Upload times out waiting for `/admin/works`** — create stays on the form with **Work added**; tests should click **Back to works**.
- **Image validation errors** — fixture dimensions out of range.

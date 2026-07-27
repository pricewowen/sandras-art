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

Some tests (e.g. the admin artwork upload flow) require a real admin login and will be **skipped** if these aren't set:

| Variable              | Description                                  |
|-----------------------|-----------------------------------------------|
| `E2E_ADMIN_EMAIL`     | Email of a test admin account                |
| `E2E_ADMIN_PASSWORD`  | Password for the test admin account          |

Set these in a `.env` file at `apps/frontend/.env` (not committed to git):

```
E2E_ADMIN_EMAIL=admin@example.com
E2E_ADMIN_PASSWORD=your-test-password
```

> The test admin account should be a dedicated seeded test user — not a real person's personal login — so credentials don't break when someone changes their password.

In CI, these are supplied as GitHub repository secrets (`Settings → Secrets and variables → Actions`) and injected into the workflow's `env:` block. See `.github/workflows/frontend-ci.yml`.

## Running tests locally

From `apps/frontend`:

```bash
# Run all e2e tests (headless)
npx playwright test

# Run a specific test file
npx playwright test tests/admin-artwork-upload.spec.ts

# Run with the Playwright UI (interactive, great for debugging)
npx playwright test --ui

# View the last HTML report
npx playwright show-report
```

Playwright will automatically build and start the app on `http://localhost:3000` before running tests (see `webServer` in `playwright.config.ts`). If a dev server is already running locally, it will reuse it instead of starting a new one.

## Fixtures

Test fixtures (e.g. sample images) live in `tests/fixtures/`.

- `test-artwork.jpg` — used by the admin upload flow test. It **must** be between 800×600 and 1920×1080 pixels, or the upload form's client-side validation will reject it and the test will fail with a timeout waiting for redirect (not an obvious error, so this is worth remembering).
- Fixture files must be committed to the repo (check they aren't excluded by `.gitignore`) — CI runners won't have any local-only files.

## Continuous Integration

E2E tests run automatically in GitHub Actions on pushes and pull requests to `main`/`master` that touch `apps/frontend/**`. This runs as its own workflow, separate from the frontend build/compile check:

- **`.github/workflows/frontend-ci.yml`** — installs dependencies and runs `npm run build` to catch compile errors early.
- **`.github/workflows/playwright-tests.yml`** — installs Playwright browsers, builds + starts the app, and runs the full Playwright suite. Runs on `windows-latest`.

Both workflow files must live at the **repo root** under `.github/workflows/` — GitHub Actions does not read workflow files nested inside subfolders like `apps/frontend/.github/`.

These two workflows run independently and appear as separate checks on a PR. The e2e workflow does not currently wait for the build workflow to succeed first, so it's possible (though uncommon) for e2e to run against a build that's failing elsewhere.

Playwright HTML reports are uploaded as a CI artifact on every run (pass or fail) and can be downloaded from the workflow run page in GitHub Actions.

## Troubleshooting

- **Tests are being skipped** — `E2E_ADMIN_EMAIL` / `E2E_ADMIN_PASSWORD` aren't set. Add them to your local `.env` or confirm they're set as CI secrets.
- **`ENOENT` on a fixture file** — the file referenced in the test doesn't exist at the expected path, or was renamed without updating the test. Check `tests/fixtures/`.
- **Upload test times out waiting for redirect** — check the page snapshot/error context in the test report for a validation error (e.g. image dimensions out of range) rather than assuming it's a timing issue.
- **Login step fails** — confirm the admin test account credentials are still valid and the account has admin access.
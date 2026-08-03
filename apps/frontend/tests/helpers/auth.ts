import { expect, type Page } from '@playwright/test'

/**
 * Shared admin auth helpers for Playwright.
 * Browser posts to same-origin /api/auth/login, then the BFF stores an HttpOnly jwt cookie.
 * JWT_COOKIE_SECURE must be false on http://localhost or the cookie never sticks.
 */

export const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? ''
export const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? ''

/** Message used with test.skip when admin secrets are missing in CI or local. */
export const ADMIN_ENV_SKIP_MESSAGE =
  'E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD not set. Set these to a real ADMIN or SUPER_ADMIN account.'

/** True when both admin credentials are present. */
export function hasAdminCredentials(): boolean {
  return Boolean(ADMIN_EMAIL && ADMIN_PASSWORD)
}

export type AdminSignInOptions = {
  /**
   * When true, login sends rememberMe so the jwt cookie gets maxAge.
   * Default true: CI session cookies without maxAge were dropping before multipart create (401).
   */
  rememberMe?: boolean
}

/**
 * Sign in as the E2E admin and wait for /admin/dashboard.
 * Uses relative paths so playwright.config baseURL is the single host source of truth.
 */
export async function adminSignIn(page: Page, options: AdminSignInOptions = {}) {
  const rememberMe = options.rememberMe !== false

  await page.goto('/sign-in')
  await page.locator('#sign-in-email').fill(ADMIN_EMAIL)
  await page.locator('#sign-in-password').fill(ADMIN_PASSWORD)

  if (rememberMe) {
    const remember = page.locator('input[name="remember"]')
    if ((await remember.count()) > 0) {
      await remember.check()
    }
  }

  const submit = page.locator('.sign-in-form__submit').first()
  await expect(submit).toBeEnabled({ timeout: 10_000 })

  // Login bridge goes to gateway /auth/login, then Set-Cookie jwt for later /api/v1 Bearer hops.
  const [loginRes] = await Promise.all([
    page.waitForResponse(
      (res) =>
        res.url().includes('/api/auth/login') && res.request().method() === 'POST',
      { timeout: 45_000 },
    ),
    submit.click(),
  ])
  expect(loginRes.ok(), `admin login failed: ${loginRes.status()}`).toBeTruthy()

  // getPostLoginPath sends ADMIN and SUPER_ADMIN to the desk home.
  await page.waitForURL('**/admin/dashboard', { timeout: 30_000 })
  await expect(page).toHaveURL(/\/admin\/dashboard$/)

  // Fail fast if Secure cookies dropped the jwt on http://localhost.
  const cookies = await page.context().cookies()
  const jwt = cookies.find((c) => c.name === 'jwt')
  expect(jwt?.value, 'expected HttpOnly jwt cookie after admin login').toBeTruthy()
}

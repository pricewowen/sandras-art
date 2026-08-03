import { test, expect } from '@playwright/test'

// Admin test credentials from environment variables. Never hardcode.
const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? ''
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? ''

test.describe('Admin login flow', () => {
  test.beforeEach(() => {
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      test.skip(
        true,
        'E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD not set — skipping login test. ' +
          'Set these env vars to a real ADMIN or SUPER_ADMIN test account to run this.',
      )
    }
  })

  test('admin logs in through the gateway and reaches the dashboard', async ({
    page,
    context,
  }) => {
    await page.goto('/sign-in')

    await page.locator('#sign-in-email').fill(ADMIN_EMAIL)
    await page.locator('#sign-in-password').fill(ADMIN_PASSWORD)

    const submit = page.locator('.sign-in-form__submit')
    await expect(submit).toBeEnabled({ timeout: 10_000 })

    const [loginRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes('/api/auth/login') && res.request().method() === 'POST',
        { timeout: 45_000 },
      ),
      submit.click(),
    ])
    expect(loginRes.ok(), `expected login 2xx, got ${loginRes.status()}`).toBeTruthy()

    // getPostLoginPath() sends both ADMIN and SUPER_ADMIN to /admin/dashboard
    await page.waitForURL('**/admin/dashboard', { timeout: 30_000 })
    await expect(page).toHaveURL(/\/admin\/dashboard$/)

    const cookies = await context.cookies()
    const jwtCookie = cookies.find((c) => c.name === 'jwt')
    expect(jwtCookie, 'expected a "jwt" cookie to be set after login').toBeTruthy()
    expect(jwtCookie?.value).toBeTruthy()
    expect(jwtCookie?.httpOnly).toBe(true)

    await page.reload()
    await expect(page).toHaveURL(/\/admin\/dashboard$/, { timeout: 30_000 })
  })

  test('invalid credentials show an error and do not set a JWT cookie', async ({
    page,
    context,
  }) => {
    await page.goto('/sign-in')

    await page.locator('#sign-in-email').fill(ADMIN_EMAIL || 'nonexistent@sandrasart.ca')
    await page.locator('#sign-in-password').fill('definitely-wrong-password')

    const submit = page.locator('.sign-in-form__submit')
    await expect(submit).toBeEnabled({ timeout: 10_000 })

    const [loginRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes('/api/auth/login') && res.request().method() === 'POST',
        { timeout: 45_000 },
      ),
      submit.click(),
    ])
    expect(loginRes.ok()).toBeFalsy()

    // Slow prod gateway: wait longer than softFetch's typical round-trip.
    await expect(page.getByText('Invalid email or password.')).toBeVisible({
      timeout: 25_000,
    })
    await expect(page).toHaveURL(/\/sign-in$/)

    const cookies = await context.cookies()
    const jwtCookie = cookies.find((c) => c.name === 'jwt')
    expect(jwtCookie).toBeUndefined()
  })
})

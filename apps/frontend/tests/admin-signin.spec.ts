import { test, expect } from '@playwright/test'

import {
  ADMIN_EMAIL,
  ADMIN_ENV_SKIP_MESSAGE,
  adminSignIn,
  hasAdminCredentials,
} from './helpers/auth'

test.describe('Admin login flow', () => {
  test.skip(!hasAdminCredentials(), ADMIN_ENV_SKIP_MESSAGE)

  test('admin logs in through the gateway and reaches the dashboard', async ({
    page,
    context,
  }) => {
    await adminSignIn(page)

    // HttpOnly jwt is set by /api/auth/login. Browser JS must never read document.cookie for it.
    const cookies = await context.cookies()
    const jwtCookie = cookies.find((c) => c.name === 'jwt')
    expect(jwtCookie, 'expected a jwt cookie after login').toBeTruthy()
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

    const submit = page.locator('.sign-in-form__submit').first()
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

    // Slow prod gateway: wait longer than a typical softFetch round trip.
    await expect(page.getByText('Invalid email or password.')).toBeVisible({
      timeout: 25_000,
    })
    await expect(page).toHaveURL(/\/sign-in$/)

    const cookies = await context.cookies()
    const jwtCookie = cookies.find((c) => c.name === 'jwt')
    expect(jwtCookie).toBeUndefined()
  })
})

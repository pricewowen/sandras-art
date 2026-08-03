import { test, expect } from '@playwright/test'

import {
  ADMIN_ENV_SKIP_MESSAGE,
  adminSignIn,
  hasAdminCredentials,
} from './helpers/auth'

/**
 * PROJ-337: regular ADMIN must not mutate /admin/users (SUPER_ADMIN only).
 * page.request shares the browser cookie jar. BFF attaches Bearer from the jwt cookie.
 */
test.describe('PROJ-337 Subtask 2: Super Admin Route Denial', () => {
  test.skip(!hasAdminCredentials(), ADMIN_ENV_SKIP_MESSAGE)

  test('Sandra (ADMIN) is denied GET/POST/PATCH on /admin/users', async ({
    page,
    context,
  }) => {
    await adminSignIn(page)

    const cookies = await context.cookies()
    const jwtCookie = cookies.find((c) => c.name === 'jwt')
    expect(jwtCookie?.value, 'expected HttpOnly jwt cookie after login').toBeTruthy()

    // Relative BFF paths use playwright.config baseURL. Avoid hardcoding localhost.
    const sanityCheck = await page.request.get('/api/v1/auth/me')
    expect(sanityCheck.ok()).toBeTruthy()

    // SUPER_ADMIN-only operations must be 403, not 401 or 200.
    const getUsers = await page.request.get('/api/v1/admin/users')
    expect(getUsers.status()).toBe(403)

    const createUser = await page.request.post('/api/v1/admin/users', {
      data: { email: 'should-not-be-created@example.com', role: 'ADMIN' },
    })
    expect(createUser.status()).toBe(403)

    const patchUser = await page.request.patch('/api/v1/admin/users', {
      data: { email: process.env.E2E_ADMIN_EMAIL, role: 'SUPER_ADMIN' },
    })
    expect(patchUser.status()).toBe(403)
  })
})

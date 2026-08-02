import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
// Same-origin BFF. HttpOnly jwt is attached by the browser cookie jar on page.request.
const API_URL = process.env.BASE_URL
    ? `${process.env.BASE_URL.replace(/\/$/, '')}/api/v1`
    : 'http://localhost:3000/api/v1';
const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? '';
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? '';

test.describe('PROJ-337 Subtask 2: Super Admin Route Denial', () => {

    test.skip(!ADMIN_EMAIL || !ADMIN_PASSWORD, 'E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD not set');

    test('Sandra (ADMIN) is denied GET/POST/PATCH on /admin/users', async ({ page, context }) => {
        // Sign in through the real UI so we get a genuine HttpOnly jwt cookie.
        await page.goto(`${BASE_URL}/sign-in`);
        await page.locator('#sign-in-email').fill(ADMIN_EMAIL);
        await page.locator('#sign-in-password').fill(ADMIN_PASSWORD);

        const submit = page.locator('.sign-in-form__submit').first();
        await expect(submit).toBeEnabled({ timeout: 10_000 });

        await Promise.all([
            page.waitForURL('**/admin/dashboard', { timeout: 15000 }),
            submit.click(),
        ]);

        await expect(page).toHaveURL(/\/admin\/dashboard$/);

        const cookies = await context.cookies();
        const jwtCookie = cookies.find((c) => c.name === 'jwt');
        expect(jwtCookie?.value, 'expected HttpOnly jwt cookie after login').toBeTruthy();

        // page.request shares the cookie jar; BFF attaches Bearer from the jwt cookie.
        // Use /auth/me so ADMIN sanity does not depend on SUPER_ADMIN-only settings routes.
        const sanityCheck = await page.request.get(`${API_URL}/auth/me`);
        expect(sanityCheck.ok()).toBeTruthy();

        // The three SUPER_ADMIN-only operations — all should be 403, not 401/200.
        const getUsers = await page.request.get(`${API_URL}/admin/users`);
        expect(getUsers.status()).toBe(403);

        const createUser = await page.request.post(`${API_URL}/admin/users`, {
            data: { email: 'should-not-be-created@example.com', role: 'ADMIN' },
        });
        expect(createUser.status()).toBe(403);

        const patchUser = await page.request.patch(`${API_URL}/admin/users`, {
            data: { email: ADMIN_EMAIL, role: 'SUPER_ADMIN' },
        });
        expect(patchUser.status()).toBe(403);
    });
});

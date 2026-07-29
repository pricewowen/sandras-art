import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8082/api/v1';
const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? '';
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? '';

test.describe('PROJ-337 Subtask 2: Super Admin Route Denial', () => {

    test.skip(!ADMIN_EMAIL || !ADMIN_PASSWORD, 'E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD not set');

    test('Sandra (ADMIN) is denied GET/POST/PATCH on /admin/users', async ({ page }) => {
        // Sign in through the real UI so we get a genuine session cookie/JWT,
        await page.goto(`${BASE_URL}/sign-in`);
        await page.locator('#sign-in-email').fill(ADMIN_EMAIL);
        await page.locator('#sign-in-password').fill(ADMIN_PASSWORD);

        await Promise.all([
            page.waitForURL('**/admin/dashboard', { timeout: 15000 }),
            page.locator('.sign-in-form__submit').first().click(),
        ]);

        await expect(page).toHaveURL(/\/admin\/dashboard$/);

        const token = await page.evaluate(() => {
            const match = document.cookie.split('; ').find((row) => row.startsWith('jwt='));
            return match ? match.slice('jwt='.length) : null;
        });
        expect(token).toBeTruthy(); // fail fast with a clear message if the cookie's missing

        const authHeaders = { Authorization: `Bearer ${token}` };

        // Sanity check: confirm the session is valid at all before testing denial
        const sanityCheck = await page.request.get(`${API_URL}/admin/settings/ai`, {
            headers: authHeaders,
        });
        expect(sanityCheck.ok()).toBeTruthy();

        // The three SUPER_ADMIN-only operations — all should be 403, not 401/200.
        const getUsers = await page.request.get(`${API_URL}/admin/users`, {
            headers: authHeaders,
        });
        expect(getUsers.status()).toBe(403);

        const createUser = await page.request.post(`${API_URL}/admin/users`, {
            headers: authHeaders,
            data: { email: 'should-not-be-created@example.com', role: 'ADMIN' },
        });
        expect(createUser.status()).toBe(403);

        const patchUser = await page.request.patch(`${API_URL}/admin/users`, {
            headers: authHeaders,
            data: { email: ADMIN_EMAIL, role: 'SUPER_ADMIN' },
        });
        expect(patchUser.status()).toBe(403);
    });
});

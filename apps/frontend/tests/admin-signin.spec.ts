import { test, expect } from '@playwright/test';

// Admin test credentials from environment variables. Never hardcode.

const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? '';
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? '';

test.describe('Admin login flow', () => {
    test.beforeEach(() => {
        if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
            test.skip(
                true,
                'E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD not set — skipping login test. ' +
                'Set these env vars to a real ADMIN or SUPER_ADMIN test account to run this.'
            );
        }
    });

    test('admin logs in through the gateway and reaches the dashboard', async ({ page, context }) => {
        await page.goto('/sign-in');

        // Selectors from SignInForm.tsx: ids are sign-in-email / sign-in-password
        await page.locator('#sign-in-email').fill(ADMIN_EMAIL);
        await page.locator('#sign-in-password').fill(ADMIN_PASSWORD);

        const submit = page.locator('.sign-in-form__submit');
        await expect(submit).toBeEnabled({ timeout: 10_000 });
        await submit.click();


        // getPostLoginPath() sends both ADMIN and SUPER_ADMIN to /admin/dashboard
        await page.waitForURL('**/admin/dashboard', { timeout: 10_000 });
        await expect(page).toHaveURL(/\/admin\/dashboard$/);

        // JWT is HttpOnly (set by /api/auth/login). Playwright context can still read it.
        const cookies = await context.cookies();
        const jwtCookie = cookies.find((c) => c.name === 'jwt');
        expect(jwtCookie, 'expected a "jwt" cookie to be set after login').toBeTruthy();
        expect(jwtCookie?.value).toBeTruthy();
        expect(jwtCookie?.httpOnly).toBe(true);

        // Confirm the cookie is actually being sent on subsequent requests:
        // reload the dashboard and make sure we're not bounced back to /sign-in,
        // which would happen if the auth gate didn't see a valid JWT.
        await page.reload();
        await expect(page).toHaveURL(/\/admin\/dashboard$/);
    });

    test('invalid credentials show an error and do not set a JWT cookie', async ({ page, context }) => {
        await page.goto('/sign-in');

        await page.locator('#sign-in-email').fill(ADMIN_EMAIL || 'nonexistent@sandrasart.ca');
        await page.locator('#sign-in-password').fill('definitely-wrong-password');

        const submit = page.locator('.sign-in-form__submit');
        await expect(submit).toBeEnabled({ timeout: 10_000 });
        await submit.click();

        // SignInForm.tsx sets errors.email = 'Invalid email or password.' on failure
        await expect(page.getByText('Invalid email or password.')).toBeVisible();

        // Should still be on /sign-in. No redirect happened.
        await expect(page).toHaveURL(/\/sign-in$/);

        const cookies = await context.cookies();
        const jwtCookie = cookies.find((c) => c.name === 'jwt');
        expect(jwtCookie).toBeUndefined();
    });
});
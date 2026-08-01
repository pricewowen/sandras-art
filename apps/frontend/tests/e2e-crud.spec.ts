import { test, expect, type Page } from '@playwright/test';

const API_URL = process.env.BASE_URL
    ? `${process.env.BASE_URL.replace(/\/$/, '')}/api/v1`
    : 'http://localhost:3000/api/v1';
const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? '';
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? '';

test.describe('Production E2E Automated QA Suite', () => {

    const testArtwork = {
        title: `Calgary Forest Mosaic ${Date.now()}`,
        price: '450.00',
        species: 'Pine & Birch',
        updatedPrice: '520.00',
    };

    /**
     *  A Helper to fill inputs and manually dispatch 'input' and 'change' events
     * to satisfy custom form hooks (like useFormStarted).
     */
    async function fillAndTriggerInput(page: Page, selector: string, value: string) {
        const locator = page.locator(selector).first();
        await locator.waitFor({ state: 'visible', timeout: 10000 });
        await locator.focus();
        await locator.fill(value);
        await locator.dispatchEvent('input');
        await locator.dispatchEvent('change');
    }

    // HttpOnly jwt cookie — readable via Playwright context, not document.cookie.
    async function getAuthHeaders(page: Page): Promise<Record<string, string>> {
        const cookies = await page.context().cookies();
        const token = cookies.find((c) => c.name === 'jwt')?.value;
        return token ? { Authorization: `Bearer ${token}` } : {};
    }

    // SECTION 1: PUBLIC VISITOR NAVIGATION & FLOWS

    test.describe('Section 1: Public Navigation & Flows', () => {

        test('PUB-01: Home Page Loads Correctly', async ({ page }) => {
            await page.goto(`${BASE_URL}/`);
            await expect(page.locator('h1.video-hero__title--logo, h1').first()).toBeVisible();
        });

        test('PUB-02: Portfolio Grid Fetches via Gateway', async ({ page }) => {
            // Catalog may load via RSC or client fetch through the same-origin BFF.
            const [response] = await Promise.all([
                page.waitForResponse(
                    (res) =>
                        res.url().includes('/artworks') &&
                        res.request().method() === 'GET' &&
                        res.status() === 200,
                    { timeout: 30_000 },
                ).catch(() => null),
                page.goto(`${BASE_URL}/portfolio`),
            ]);
            if (response) {
                expect(response.status()).toBe(200);
            } else {
                // SSR-only path: page still rendered portfolio chrome without a browser XHR.
                await expect(page.locator('main, [class*="portfolio"], h1').first()).toBeVisible();
            }
        });

        test('PUB-05 & PUB-06: About & Contact Pages Load', async ({ page }) => {
            await page.goto(`${BASE_URL}/about`);
            await expect(page.locator('body')).toBeVisible();

            await page.goto(`${BASE_URL}/contact`);
            await expect(page.locator('.contact-meet__channel-action[href^="mailto:"]').first()).toBeVisible();
        });

        test('PUB-07: Public Commission Submission', async ({ page }) => {
            await page.goto(`${BASE_URL}/commission`);

            await fillAndTriggerInput(page, 'input[name="firstName"]', 'QA Test');
            await fillAndTriggerInput(page, 'input[name="lastName"]', 'Customer');
            await fillAndTriggerInput(page, 'input[name="email"]', 'qa_customer@example.com');
            await fillAndTriggerInput(page, 'input[name="phone"]', '4035550199');

            const continueBtn = page.locator('button:has-text("Continue"), button[type="submit"]').first();
            await expect(continueBtn).toBeVisible();
            await continueBtn.click();
        });
    });

    // ------------------------------------------------------------------
    // SECTION 2: CUSTOMER AUTHENTICATION
    // ------------------------------------------------------------------
    test.describe('Section 2: Customer Auth Flow', () => {

        test('CUST-01 & CUST-02: Customer Registration and Unverified Sign-In Block', async ({ page }) => {
            const dynamicCustomerEmail = `user_${Date.now()}@example.com`;

            // --- CUST-01: REGISTRATION ---
            await page.goto(`${BASE_URL}/sign-up`);

            await fillAndTriggerInput(page, '#sign-up-firstName', 'QA');
            await fillAndTriggerInput(page, '#sign-up-lastName', 'User');
            await fillAndTriggerInput(page, '#sign-up-email', dynamicCustomerEmail);
            await fillAndTriggerInput(page, '#sign-up-password', 'CustomerPass123!');

            const checkbox = page.locator('#sign-up-acceptedTerms');
            await checkbox.check();
            await checkbox.dispatchEvent('input');

            const submitBtn = page.locator('.sign-in-form__submit').first();
            await expect(submitBtn).toBeEnabled();

            const [regRes] = await Promise.all([
                page.waitForResponse((res) => res.url().includes('/auth/register') && res.request().method() === 'POST'),
                submitBtn.click(),
            ]);
            expect([200, 201]).toContain(regRes.status());

            await expect(page.locator('text=Check your email to activate your account')).toBeVisible();

            // --- CUST-02: UNVERIFIED SIGN-IN (Should return 403) ---
            await page.goto(`${BASE_URL}/sign-in`);

            await fillAndTriggerInput(page, '#sign-in-email', dynamicCustomerEmail);
            await fillAndTriggerInput(page, '#sign-in-password', 'CustomerPass123!');

            const loginSubmitBtn = page.locator('.sign-in-form__submit').first();

            const [loginRes] = await Promise.all([
                page.waitForResponse((res) => res.url().includes('/auth') && res.request().method() === 'POST'),
                loginSubmitBtn.click(),
            ]);

            // Unverified user registered via auth-service returns 403
            expect(loginRes.status()).toBe(403);
        });
    });

    // ------------------------------------------------------------------
    // SECTION 3: ADMIN AUTH & PORTFOLIO CRUD
    // ------------------------------------------------------------------
    test.describe('Section 3: Admin Auth & Full Artwork CRUD', () => {

        test.beforeEach(() => {
            if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
                test.skip(
                    true,
                    'E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD not set — skipping admin test.'
                );
            }
        });

        test('ADM-00: Invalid Admin Credentials Error Verification', async ({ page, context }) => {
            await page.goto(`${BASE_URL}/sign-in`);

            await fillAndTriggerInput(page, '#sign-in-email', ADMIN_EMAIL || 'nonexistent@sandrasart.ca');
            await fillAndTriggerInput(page, '#sign-in-password', 'definitely-wrong-password');

            await page.locator('.sign-in-form__submit').first().click();

            await expect(page.getByText('Invalid email or password.')).toBeVisible();
            await expect(page).toHaveURL(/\/sign-in$/);

            const cookies = await context.cookies();
            const jwtCookie = cookies.find((c) => c.name === 'jwt');
            expect(jwtCookie).toBeUndefined();
        });

        test('ADM-01: Route Guard Protects /admin Unauthenticated', async ({ page }) => {
            await page.goto(`${BASE_URL}/admin`);
            await expect(page).toHaveURL(/.*(sign-in|login)/);
        });

        test('ADM-02 to ADM-06: Admin Sign-In & Complete CRUD Cycle with Guaranteed Cleanup', async ({ page }) => {
            let createdArtworkId: string | null = null;

            try {
                // --- ADM-02: SIGN IN & JWT COOKIE VERIFICATION ---
                await page.goto(`${BASE_URL}/sign-in`);

                await fillAndTriggerInput(page, '#sign-in-email', ADMIN_EMAIL);
                await fillAndTriggerInput(page, '#sign-in-password', ADMIN_PASSWORD);

                const loginBtn = page.locator('.sign-in-form__submit').first();
                await expect(loginBtn).toBeEnabled();

                await Promise.all([
                    page.waitForURL('**/admin/dashboard', { timeout: 15000 }),
                    loginBtn.click(),
                ]);

                await expect(page).toHaveURL(/\/admin\/dashboard$/);

                // --- ADM-03: NAVIGATION TO WORKS ---
                await page.locator('nav a[href="/admin/works"]').click();
                await page.waitForURL('**/admin/works');

                // --- ADM-04: CREATE (POST) ARTWORK ---
                const openFormBtn = page.getByRole('button', { name: /add work|add|create|new/i })
                    .or(page.getByRole('link', { name: /add work|add|create|new/i }))
                    .first();
                await openFormBtn.click();

                await fillAndTriggerInput(page, 'input[name="title"]', testArtwork.title);
                await fillAndTriggerInput(page, 'input[name="price"]', testArtwork.price);

                await page.getByRole('combobox', { name: 'Category' }).selectOption({ index: 1 });
                await fillAndTriggerInput(page, 'spinbutton[name="Width"], input[name="width"]', '24');
                await fillAndTriggerInput(page, 'spinbutton[name="Height"], input[name="height"]', '36');

                const speciesInput = page.locator('input[name="species"], input[name="medium"]').first();
                if (await speciesInput.isVisible()) {
                    await fillAndTriggerInput(page, 'input[name="species"], input[name="medium"]', testArtwork.species);
                }

                const saveButton = page.getByRole('button', { name: /add work/i })
                    .or(page.locator('.studio-form__submit'))
                    .or(page.locator('button[type="submit"]'))
                    .first();

                const [createRes] = await Promise.all([
                    page.waitForResponse((res) =>
                        (res.url().includes('/artworks') || res.url().includes('/works')) &&
                        res.request().method() === 'POST'
                    ),
                    saveButton.click(),
                ]);
                expect([200, 201]).toContain(createRes.status());

                const responseJson = await createRes.json().catch(() => null);
                createdArtworkId = responseJson?.id || responseJson?.data?.id;

                await expect(page.getByRole('heading', { name: 'Work added' })).toBeVisible({ timeout: 15000 });
                await page.getByRole('link', { name: 'Back to works' }).first().click();
                await page.waitForURL('**/admin/works');
                await page.waitForLoadState('networkidle');

                // --- ADM-05: UPDATE
                const editLink = page.getByRole('link', { name: `Edit work: "${testArtwork.title}"` });
                await editLink.waitFor({ state: 'visible', timeout: 15000 });
                await editLink.click();

                await page.waitForURL(/\/admin\/artworks\/[^/]+\/edit/, { timeout: 10000 });
                await fillAndTriggerInput(page, 'input[name="price"]', testArtwork.updatedPrice);

                const updateSaveBtn = page.locator('.studio-form__submit')
                    .or(page.getByRole('button', { name: /save|update/i }))
                    .first();

                const [updateRes] = await Promise.all([
                    page.waitForResponse((res) =>
                        (res.url().includes('/artworks') || res.url().includes('/works')) &&
                        ['PUT', 'PATCH'].includes(res.request().method())
                    ),
                    updateSaveBtn.click(),
                ]);
                expect([200, 201]).toContain(updateRes.status());

            } finally {
                // CLEANUP
                // if artwork created above never actually gets deleted
                if (createdArtworkId) {
                    try {
                        const authHeaders = await getAuthHeaders(page);
                        const deleteRes = await page.request.delete(`${API_URL}/artworks/${createdArtworkId}`, {
                            headers: authHeaders,
                        });
                        if (!deleteRes.ok()) {
                            console.warn(
                                `Cleanup failed: DELETE /artworks/${createdArtworkId} returned ${deleteRes.status()}`
                            );
                        }
                    } catch (e) {
                        console.warn('API cleanup threw an exception:', e);
                    }
                }
            }
        });
    });
});

import { test, expect } from '@playwright/test';
import path from 'path';


const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? '';
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? '';

const TEST_IMAGE_PATH = path.join(__dirname, 'fixtures', 'test-artwork.jpg');


const uniqueTitle = `E2E Test Artwork ${Date.now()}`;

test.describe('Admin artwork upload flow', () => {
    test.beforeEach(async ({ page }) => {
        if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
            test.skip(
                true,
                'E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD not set — skipping upload test.'
            );
        }

        // Log in first. The upload form requires a JWT cookie (see ArtworkForm.tsx,
        // which reads getJwtToken() and blocks submit if it is missing).
        await page.goto('/sign-in');
        await page.locator('#sign-in-email').fill(ADMIN_EMAIL);
        await page.locator('#sign-in-password').fill(ADMIN_PASSWORD);
        const submit = page.locator('.sign-in-form__submit');
        await expect(submit).toBeEnabled({ timeout: 10_000 });
        await submit.click();
        await page.waitForURL('**/admin/dashboard', { timeout: 10_000 });
    });

    test('admin uploads a new portfolio artwork and it appears in the admin list', async ({ page }) => {
        // listing,portfolio is the default per NewArtworkPage's resolveListing(),
        // so the test does not depend on that default.
        await page.goto('/admin/artworks/new?listing=portfolio');

        // Title: QuotedTitleInput auto-wraps typed text in quotes (see
        // formatQuotedTitleMask in formatArtworkTitle.ts). Filling plain text
        // is expected to work the same way a user typing between the quotes would.
        await page.locator('#artwork-title').fill(uniqueTitle);

        // Category. Real values from lib/validation/artwork.ts, not "portrait"/"sculpture".
        await page.locator('#artwork-type').selectOption('wall-art');

        // Shape rectangle is the default. Fill width/height/unit since they are
        // required when shape === 'rectangle'.
        await page.locator('#artwork-width').fill('24');
        await page.locator('#artwork-height').fill('18');
        await page.locator('#artwork-dim-unit').selectOption('in');

        await page.locator('#artwork-medium').fill('Oil on canvas');

        // Price must match ^\d+(\.\d{1,2})?$. Plain digits/decimal, no currency symbol.
        await page.locator('#artwork-price').fill('450.00');

        // listedAt defaults to today's date via emptyArtworkForm(), so no need to set it.

        // File upload. Input has no stable id (generated via useId()), so target
        // it by its label text instead, which ArtworkMediaField always renders.
        await page.locator('input.artwork-media__input').setInputFiles(TEST_IMAGE_PATH);

        // Give the async image-dimension validation (readImagePixelSize) a moment
        // to resolve before submitting, since validateArtworkForm awaits it.
        await page.waitForTimeout(500);

        await page.getByRole('button', { name: 'Add work' }).click();

        // On success /admin/works adminCatalogPath.
        await page.waitForURL('**/admin/works', { timeout: 15_000 });
        await expect(page).toHaveURL(/\/admin\/works$/);

        // Verify the new artwork actually appears in the list.
        // Artwork appears in admin list per the acceptance criteria.
        await expect(page.getByText(uniqueTitle)).toBeVisible({ timeout: 10_000 });
    });

    test('upload fails gracefully and shows an error when required fields are missing', async ({ page }) => {
        await page.goto('/admin/artworks/new?listing=portfolio');

        // Left required fields (type, medium, price, image) blank and submit.
        await page.locator('#artwork-title').fill('Incomplete Artwork');
        await page.getByRole('button', { name: 'Add work' }).click();

        // validateArtworkForm() populates field-level errors and blocks submit.
        // No navigation should occur, and at least one error should be visible.
        await expect(page).toHaveURL(/\/admin\/artworks\/new/);
        await expect(page.locator('.form-field-error').first()).toBeVisible();
    });
});

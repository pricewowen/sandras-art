import { test, expect, type Page } from '@playwright/test'
import path from 'path'

const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? ''
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? ''
const TEST_IMAGE_PATH = path.join(__dirname, 'fixtures', 'test-artwork.jpg')

async function adminSignIn(page: Page) {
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
  expect(loginRes.ok(), `admin login failed: ${loginRes.status()}`).toBeTruthy()
  await page.waitForURL('**/admin/dashboard', { timeout: 30_000 })
}

async function fillPortfolioArtworkForm(page: Page, title: string) {
  await page.locator('#artwork-title').fill(title)
  await page.locator('#artwork-type').selectOption('wall-art')
  await page.locator('#artwork-width').fill('24')
  await page.locator('#artwork-height').fill('18')
  await page.locator('#artwork-dim-unit').selectOption('in')
  await page.locator('#artwork-medium').fill('Oil on canvas')
  await page.locator('#artwork-price').fill('450.00')
  await page.locator('input.artwork-media__input').setInputFiles(TEST_IMAGE_PATH)
  // Async pixel validation (readImagePixelSize) before submit.
  await page.waitForTimeout(800)
}

test.describe('Admin artwork upload flow', () => {
  test.beforeEach(async ({ page }) => {
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      test.skip(
        true,
        'E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD not set — skipping upload test.',
      )
    }
    await adminSignIn(page)
  })

  test('admin uploads a new portfolio artwork and it appears in the admin list', async ({
    page,
  }) => {
    const uniqueTitle = `E2E Test Artwork ${Date.now()}`
    await page.goto('/admin/artworks/new?listing=portfolio')
    await fillPortfolioArtworkForm(page, uniqueTitle)

    const [createRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes('/api/v1/artworks') &&
          res.request().method() === 'POST',
        { timeout: 45_000 },
      ),
      page.getByRole('button', { name: 'Add work' }).click(),
    ])
    expect(
      [200, 201],
      `create artwork failed: ${createRes.status()} ${await createRes.text().catch(() => '')}`,
    ).toContain(createRes.status())

    // Create stays on the form with FormSuccessCard — no automatic /admin/works redirect.
    await expect(page.getByRole('heading', { name: 'Work added' })).toBeVisible({
      timeout: 15_000,
    })
    await page.getByRole('link', { name: 'Back to works' }).first().click()
    await page.waitForURL('**/admin/works', { timeout: 15_000 })
    await expect(page.getByText(uniqueTitle)).toBeVisible({ timeout: 15_000 })
  })

  test('admin uploads a new shop listing and it appears in the listings list', async ({
    page,
  }) => {
    const uniqueTitle = `E2E Test Listing ${Date.now()}`
    await page.goto('/admin/artworks/new?listing=shop')
    await fillPortfolioArtworkForm(page, uniqueTitle)

    const [createRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes('/api/v1/artworks') &&
          res.request().method() === 'POST',
        { timeout: 45_000 },
      ),
      page.getByRole('button', { name: 'Add listing' }).click(),
    ])
    expect(
      [200, 201],
      `create listing failed: ${createRes.status()} ${await createRes.text().catch(() => '')}`,
    ).toContain(createRes.status())

    await expect(page.getByRole('heading', { name: 'Listing added' })).toBeVisible({
      timeout: 15_000,
    })
    await page.getByRole('link', { name: 'Back to listings' }).first().click()
    await page.waitForURL('**/admin/listings', { timeout: 15_000 })
    await expect(page.getByText(uniqueTitle)).toBeVisible({ timeout: 15_000 })
  })

  test('upload fails gracefully and shows an error when required fields are missing', async ({
    page,
  }) => {
    await page.goto('/admin/artworks/new?listing=portfolio')
    await page.locator('#artwork-title').fill('Incomplete Artwork')
    await page.getByRole('button', { name: 'Add work' }).click()

    await expect(page).toHaveURL(/\/admin\/artworks\/new/)
    await expect(page.locator('.form-field-error').first()).toBeVisible()
  })
})

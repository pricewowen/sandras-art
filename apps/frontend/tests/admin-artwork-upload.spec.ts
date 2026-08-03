import { test, expect } from '@playwright/test'

import {
  ADMIN_ENV_SKIP_MESSAGE,
  adminSignIn,
  hasAdminCredentials,
} from './helpers/auth'
import { expectOkMutation, fillPortfolioArtworkForm } from './helpers/artwork'

test.describe('Admin artwork upload flow', () => {
  test.skip(!hasAdminCredentials(), ADMIN_ENV_SKIP_MESSAGE)

  test.beforeEach(async ({ page }) => {
    await adminSignIn(page)
  })

  test('admin uploads a new portfolio artwork and it appears in the admin list', async ({
    page,
  }) => {
    const uniqueTitle = `E2E Test Artwork ${Date.now()}`
    await page.goto('/admin/artworks/new?listing=portfolio')
    await fillPortfolioArtworkForm(page, uniqueTitle)

    const addWork = page.getByRole('button', { name: 'Add work' })
    await expect(addWork).toBeEnabled({ timeout: 10_000 })

    // Multipart POST goes browser → BFF /api/v1/artworks → gateway → artwork-service.
    const [createRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes('/api/v1/artworks') &&
          res.request().method() === 'POST' &&
          !res.url().includes('/checkout'),
        { timeout: 45_000 },
      ),
      addWork.click(),
    ])
    await expectOkMutation(createRes, 'create artwork')

    // Create stays on the form with FormSuccessCard. There is no automatic /admin/works redirect.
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

    const addListing = page.getByRole('button', { name: 'Add listing' })
    await expect(addListing).toBeEnabled({ timeout: 10_000 })

    const [createRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes('/api/v1/artworks') &&
          res.request().method() === 'POST' &&
          !res.url().includes('/checkout'),
        { timeout: 45_000 },
      ),
      addListing.click(),
    ])
    await expectOkMutation(createRes, 'create listing')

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

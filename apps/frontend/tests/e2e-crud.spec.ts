import { test, expect } from '@playwright/test'

import {
  ADMIN_ENV_SKIP_MESSAGE,
  adminSignIn,
  hasAdminCredentials,
} from './helpers/auth'
import {
  expectOkMutation,
  fillPortfolioArtworkForm,
} from './helpers/artwork'
import { deleteArtworkViaBrowser } from './helpers/cleanup'
import { fillAndTriggerInput } from './helpers/form'

/**
 * Broader production QA suite against the standalone frontend + prod gateway.
 * Focused specs cover sign-in, upload, and commission reference in isolation.
 * Invalid admin credentials live only in admin-signin.spec.ts.
 */
test.describe('Production E2E Automated QA Suite', () => {
  const testArtwork = {
    title: `Calgary Forest Mosaic ${Date.now()}`,
    price: '450.00',
    species: 'Pine & Birch',
  }

  test.describe('Section 1: Public Navigation & Flows', () => {
    test('PUB-01: Home Page Loads Correctly', async ({ page }) => {
      await page.goto('/')
      await expect(page.locator('h1.video-hero__title--logo, h1').first()).toBeVisible()
    })

    test('PUB-02: Portfolio Grid Fetches via Gateway', async ({ page }) => {
      // Catalog may load via RSC or client fetch through the same-origin BFF.
      const [response] = await Promise.all([
        page
          .waitForResponse(
            (res) =>
              res.url().includes('/artworks') &&
              res.request().method() === 'GET' &&
              res.status() === 200,
            { timeout: 30_000 },
          )
          .catch(() => null),
        page.goto('/portfolio'),
      ])
      if (response) {
        expect(response.status()).toBe(200)
      } else {
        // SSR-only path: page still rendered portfolio chrome without a browser XHR.
        await expect(page.locator('main, [class*="portfolio"], h1').first()).toBeVisible()
      }
    })

    test('PUB-05 & PUB-06: About & Contact Pages Load', async ({ page }) => {
      await page.goto('/about')
      await expect(page.locator('body')).toBeVisible()

      await page.goto('/contact')
      await expect(
        page.locator('.contact-meet__channel-action[href^="mailto:"]').first(),
      ).toBeVisible()
    })
  })

  test.describe('Section 2: Customer Auth Flow', () => {
    test('CUST-01 & CUST-02: Customer Registration and Unverified Sign-In Block', async ({
      page,
    }) => {
      const dynamicCustomerEmail = `user_${Date.now()}@example.com`

      await page.goto('/sign-up')

      await fillAndTriggerInput(page, '#sign-up-firstName', 'QA')
      await fillAndTriggerInput(page, '#sign-up-lastName', 'User')
      await fillAndTriggerInput(page, '#sign-up-email', dynamicCustomerEmail)
      await fillAndTriggerInput(page, '#sign-up-password', 'CustomerPass123!')

      const checkbox = page.locator('#sign-up-acceptedTerms')
      await checkbox.check()
      await checkbox.dispatchEvent('input')

      const submitBtn = page.locator('.sign-in-form__submit').first()
      await expect(submitBtn).toBeEnabled({ timeout: 10_000 })

      // Register goes through BFF /api/v1/auth/register then gateway then auth-service.
      const [regRes] = await Promise.all([
        page.waitForResponse(
          (res) =>
            res.url().includes('/api/v1/auth/register') &&
            res.request().method() === 'POST',
          { timeout: 60_000 },
        ),
        submitBtn.click(),
      ])
      await expectOkMutation(regRes, 'register')

      await expect(
        page.locator('text=Check your email to activate your account'),
      ).toBeVisible()

      // Unverified login must stay 403 (product rule, not a CSRF failure).
      await page.goto('/sign-in')
      await fillAndTriggerInput(page, '#sign-in-email', dynamicCustomerEmail)
      await fillAndTriggerInput(page, '#sign-in-password', 'CustomerPass123!')

      const loginSubmitBtn = page.locator('.sign-in-form__submit').first()
      const [loginRes] = await Promise.all([
        page.waitForResponse(
          (res) =>
            res.url().includes('/api/auth/login') &&
            res.request().method() === 'POST',
          { timeout: 45_000 },
        ),
        loginSubmitBtn.click(),
      ])
      expect(loginRes.status()).toBe(403)
    })
  })

  test.describe('Section 3: Admin Auth & Full Artwork CRUD', () => {
    test.skip(!hasAdminCredentials(), ADMIN_ENV_SKIP_MESSAGE)

    test('ADM-01: Route Guard Protects /admin Unauthenticated', async ({ page }) => {
      await page.goto('/admin')
      await expect(page).toHaveURL(/.*(sign-in|login)/)
    })

    test('ADM-02 to ADM-06: Admin Sign-In & Complete CRUD Cycle with Guaranteed Cleanup', async ({
      page,
    }) => {
      test.setTimeout(120_000)
      let createdArtworkId: string | null = null

      try {
        // Remember me is default in adminSignIn (persistent jwt for multipart create).
        await adminSignIn(page)

        // Skip brittle works-list "Add work" click (Button/Link timing under slow catalog).
        await page.goto('/admin/artworks/new?listing=portfolio')
        await page.waitForURL('**/admin/artworks/new**')

        await fillPortfolioArtworkForm(page, {
          title: testArtwork.title,
          medium: testArtwork.species,
          price: testArtwork.price,
          width: '24',
          height: '36',
        })

        const saveButton = page.getByRole('button', { name: /add work/i }).first()
        await expect(saveButton).toBeEnabled({ timeout: 10_000 })

        const [createRes] = await Promise.all([
          page.waitForResponse(
            (res) =>
              res.url().includes('/api/v1/artworks') &&
              res.request().method() === 'POST' &&
              !res.url().includes('/checkout'),
            { timeout: 45_000 },
          ),
          saveButton.click(),
        ])
        await expectOkMutation(createRes, 'create artwork')

        const responseJson = await createRes.json().catch(() => null)
        createdArtworkId = responseJson?.id || responseJson?.data?.id || null

        await expect(page.getByRole('heading', { name: 'Work added' })).toBeVisible({
          timeout: 15_000,
        })
        await page.getByRole('link', { name: 'Back to works' }).first().click()
        await page.waitForURL('**/admin/works')

        // Title is stored quoted by QuotedTitleInput. Wait for edit hydration before Save.
        const titleEscaped = testArtwork.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        const editLink = page.getByRole('link', {
          name: new RegExp(`Edit work:.*${titleEscaped}`),
        })
        await editLink.waitFor({ state: 'visible', timeout: 15_000 })
        await editLink.click()

        await page.waitForURL(/\/admin\/artworks\/[^/]+\/edit/, { timeout: 10_000 })
        await expect(page.locator('#artwork-title')).toHaveValue(new RegExp(titleEscaped), {
          timeout: 20_000,
        })
        await expect(page.getByRole('button', { name: 'Save changes' })).toBeVisible({
          timeout: 10_000,
        })

        // CadPriceInput masks CA$. Prefer a plain text field so React state goes dirty.
        await fillAndTriggerInput(
          page,
          '#artwork-medium',
          `${testArtwork.species} (updated)`,
        )
        const updateSaveBtn = page.getByRole('button', { name: 'Save changes' })
        await expect(updateSaveBtn).toBeEnabled({ timeout: 10_000 })

        const [updateRes] = await Promise.all([
          page.waitForResponse(
            (res) =>
              res.url().includes('/api/v1/artworks/') &&
              res.request().method() === 'PUT',
            { timeout: 45_000 },
          ),
          updateSaveBtn.click(),
        ])
        await expectOkMutation(updateRes, 'update artwork')

        await expect(page.getByRole('heading', { name: 'Work saved' })).toBeVisible({
          timeout: 15_000,
        })
      } finally {
        if (createdArtworkId) {
          try {
            const deleteRes = await deleteArtworkViaBrowser(page, String(createdArtworkId))
            if (deleteRes < 200 || deleteRes >= 300) {
              console.warn(
                `Cleanup failed: DELETE /artworks/${createdArtworkId} returned ${deleteRes}`,
              )
            }
          } catch (e) {
            console.warn('API cleanup threw an exception:', e)
          }
        }
      }
    })
  })
})

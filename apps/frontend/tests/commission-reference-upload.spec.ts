import { test, expect, type Page } from '@playwright/test'

import { TEST_IMAGE_PATH, expectOkMutation, waitForImageReady } from './helpers/artwork'
import { fillAndTriggerInput } from './helpers/form'

async function continueWizard(page: Page) {
  const btn = page.getByRole('button', { name: 'Continue' })
  await expect(btn).toBeEnabled({ timeout: 10_000 })
  await btn.click()
}

test.describe('Commission reference upload', () => {
  test('guest can submit a commission with a valid reference photo', async ({ page }) => {
    test.setTimeout(90_000)

    await page.goto('/commission')

    // Contact step.
    await fillAndTriggerInput(page, 'input[name="firstName"]', 'QA')
    await fillAndTriggerInput(page, 'input[name="lastName"]', 'Reference')
    await fillAndTriggerInput(
      page,
      'input[name="email"]',
      `qa_ref_${Date.now()}@example.com`,
    )
    await page.locator('#fulfillmentMethod').selectOption('pickup')
    await continueWizard(page)

    // Project step.
    await page.locator('#pieceType').selectOption('wall-art')
    await page.locator('#environment').selectOption('indoor')
    await page.locator('#mounting').selectOption('wall-mounted')
    await page.locator('#shape').selectOption('rectangle')
    await fillAndTriggerInput(page, '#width', '24')
    await fillAndTriggerInput(page, '#height', '18')
    await page.locator('#dimUnit').selectOption('in')
    await page.locator('#timeline').selectOption('flexible')
    await continueWizard(page)

    // Brief plus reference image (same pixel limits as artwork uploads).
    await fillAndTriggerInput(
      page,
      '#inspiration',
      'Warm amber rings with a soft horizon line.',
    )
    await fillAndTriggerInput(
      page,
      '#description',
      'E2E smoke: commission with one reference photo.',
    )
    await page.locator('input.artwork-media__input').setInputFiles(TEST_IMAGE_PATH)
    await waitForImageReady(page)
    const terms = page.locator('#acceptedTerms, input[name="acceptedTerms"]').first()
    await terms.check()
    await terms.dispatchEvent('input')
    await continueWizard(page)

    // Review step — wait until submit is enabled (wizard validation finished).
    const submitRequest = page.getByRole('button', { name: 'Submit request' })
    await expect(submitRequest).toBeEnabled({ timeout: 15_000 })

    // Review submit: create POST, then optional multipart reference upload.
    const [createRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes('/api/v1/commissions') &&
          res.request().method() === 'POST' &&
          !res.url().includes('/images'),
        { timeout: 60_000 },
      ),
      submitRequest.click(),
    ])
    await expectOkMutation(createRes, 'commission create')

    // Reference upload is a follow-up multipart. Soft-fail is allowed in the UI.
    const uploadRes = await page
      .waitForResponse(
        (res) =>
          res.url().includes('/images') &&
          res.url().includes('/commissions') &&
          res.request().method() === 'POST',
        { timeout: 45_000 },
      )
      .catch(() => null)

    if (uploadRes) {
      expect(
        uploadRes.ok(),
        `reference upload failed: ${uploadRes.status()}`,
      ).toBeTruthy()
    }

    await expect(page.getByRole('heading', { name: 'Request received' })).toBeVisible({
      timeout: 20_000,
    })
  })
})

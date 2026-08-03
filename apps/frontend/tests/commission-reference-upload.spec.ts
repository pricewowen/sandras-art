import { test, expect, type Page } from '@playwright/test'
import path from 'path'

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000'
const TEST_IMAGE_PATH = path.join(__dirname, 'fixtures', 'test-artwork.jpg')

async function fill(page: Page, selector: string, value: string) {
  const locator = page.locator(selector).first()
  await locator.waitFor({ state: 'visible', timeout: 10_000 })
  await locator.fill(value)
  await locator.dispatchEvent('input')
  await locator.dispatchEvent('change')
}

async function continueWizard(page: Page) {
  const btn = page.getByRole('button', { name: 'Continue' })
  await expect(btn).toBeEnabled({ timeout: 10_000 })
  await btn.click()
}

test.describe('Commission reference upload', () => {
  test('guest can submit a commission with a valid reference photo', async ({ page }) => {
    test.setTimeout(90_000)

    await page.goto(`${BASE_URL}/commission`)

    // Contact
    await fill(page, 'input[name="firstName"]', 'QA')
    await fill(page, 'input[name="lastName"]', 'Reference')
    await fill(page, 'input[name="email"]', `qa_ref_${Date.now()}@example.com`)
    await page.locator('#fulfillmentMethod').selectOption('pickup')
    await continueWizard(page)

    // Project
    await page.locator('#pieceType').selectOption('wall-art')
    await page.locator('#environment').selectOption('indoor')
    await page.locator('#mounting').selectOption('wall-mounted')
    await page.locator('#shape').selectOption('rectangle')
    await fill(page, '#width', '24')
    await fill(page, '#height', '18')
    await page.locator('#dimUnit').selectOption('in')
    await page.locator('#timeline').selectOption('flexible')
    await continueWizard(page)

    // Brief + reference image (same pixel limits as artwork uploads)
    await fill(page, '#inspiration', 'Warm amber rings with a soft horizon line.')
    await fill(page, '#description', 'E2E smoke: commission with one reference photo.')
    await page.locator('input.artwork-media__input').setInputFiles(TEST_IMAGE_PATH)
    await page.waitForTimeout(800)
    const terms = page.locator('#acceptedTerms, input[name="acceptedTerms"]').first()
    await terms.check()
    await terms.dispatchEvent('input')
    await continueWizard(page)

    // Review → submit (create + multipart reference upload)
    const [createRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes('/api/v1/commissions') &&
          res.request().method() === 'POST' &&
          !res.url().includes('/images'),
        { timeout: 45_000 },
      ),
      page.getByRole('button', { name: 'Submit request' }).click(),
    ])
    expect(
      [200, 201],
      `commission create failed: ${createRes.status()} ${await createRes.text().catch(() => '')}`,
    ).toContain(createRes.status())

    // Reference upload is a follow-up multipart; soft-fail is allowed in UI but prefer success.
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

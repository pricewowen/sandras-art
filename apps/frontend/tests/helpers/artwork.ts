import path from 'path'

import { expect, type Page } from '@playwright/test'

import { fillAndTriggerInput } from './form'

/** JPEG fixture that meets client pixel limits (800x600 to 1920x1080, max 10 MB). */
export const TEST_IMAGE_PATH = path.join(__dirname, '..', 'fixtures', 'test-artwork.jpg')

/**
 * Client-side readImagePixelSize runs after setInputFiles.
 * Submitting too early leaves images invalid and the form never POSTs (waitForResponse timeout).
 */
export async function waitForImageReady(page: Page) {
  // Pixel decode is async. Prefer a visible thumb, then a bounded floor wait.
  const preview = page
    .locator(
      '.artwork-media__preview img, .artwork-media__slot img, .artwork-media__thumb, .artwork-media__item img',
    )
    .first()
  await preview.waitFor({ state: 'visible', timeout: 8_000 }).catch(() => undefined)
  await page.waitForTimeout(1_000)
}

export type FillArtworkFormOptions = {
  title: string
  /** Default wall-art portfolio dimensions and price used by upload and CRUD specs. */
  medium?: string
  price?: string
  width?: string
  height?: string
}

/**
 * Fill the admin ArtworkForm create fields and attach the shared fixture image.
 * Caller clicks Add work / Add listing and waits for POST /api/v1/artworks.
 */
export async function fillPortfolioArtworkForm(
  page: Page,
  options: FillArtworkFormOptions | string,
) {
  const opts = typeof options === 'string' ? { title: options } : options

  // QuotedTitleInput keeps outer quotes. Fill the bare title between them via the mask.
  const titleInput = page.locator('#artwork-title')
  await titleInput.waitFor({ state: 'visible', timeout: 10_000 })
  await titleInput.click()
  await titleInput.fill(opts.title)
  await titleInput.dispatchEvent('input')
  await titleInput.dispatchEvent('change')
  await titleInput.blur()

  await page.locator('#artwork-type').selectOption('wall-art')
  await fillAndTriggerInput(page, '#artwork-width', opts.width ?? '24')
  await fillAndTriggerInput(page, '#artwork-height', opts.height ?? '18')
  await page.locator('#artwork-dim-unit').selectOption('in')
  await fillAndTriggerInput(page, '#artwork-medium', opts.medium ?? 'Oil on canvas')

  // CadPriceInput stores CA$ display. Fill amount then blur so parent keeps bare digits.
  const priceInput = page.locator('#artwork-price')
  await priceInput.click()
  await priceInput.fill(opts.price ?? '450.00')
  await priceInput.dispatchEvent('input')
  await priceInput.dispatchEvent('change')
  await priceInput.blur()

  await page.locator('input.artwork-media__input').setInputFiles(TEST_IMAGE_PATH)
  await waitForImageReady(page)
}

/** Assert a mutating response is 200 or 201, including body text on failure. */
export async function expectOkMutation(
  res: { status: () => number; text: () => Promise<string> },
  label: string,
) {
  const status = res.status()
  if (![200, 201].includes(status)) {
    const body = await res.text().catch(() => '')
    throw new Error(`${label} failed: ${status} ${body}`)
  }
}

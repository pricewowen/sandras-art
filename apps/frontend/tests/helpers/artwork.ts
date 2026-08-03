import path from 'path'

import { expect, type Page } from '@playwright/test'

/** JPEG fixture that meets client pixel limits (800x600 to 1920x1080, max 10 MB). */
export const TEST_IMAGE_PATH = path.join(__dirname, '..', 'fixtures', 'test-artwork.jpg')

/**
 * Client-side readImagePixelSize runs after setInputFiles.
 * Wait until a media preview slot appears so submit is not blocked by async validation.
 */
export async function waitForImageReady(page: Page) {
  const preview = page.locator('.artwork-media__preview, .artwork-media__slot img, .artwork-media__thumb').first()
  if ((await preview.count()) > 0) {
    await expect(preview).toBeVisible({ timeout: 5_000 }).catch(() => undefined)
  }
  // Bounded fallback when the preview selector is absent on a given form variant.
  await page.waitForTimeout(500)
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
  const opts =
    typeof options === 'string'
      ? { title: options }
      : options

  await page.locator('#artwork-title').fill(opts.title)
  await page.locator('#artwork-type').selectOption('wall-art')
  await page.locator('#artwork-width').fill(opts.width ?? '24')
  await page.locator('#artwork-height').fill(opts.height ?? '18')
  await page.locator('#artwork-dim-unit').selectOption('in')
  await page.locator('#artwork-medium').fill(opts.medium ?? 'Oil on canvas')
  await page.locator('#artwork-price').fill(opts.price ?? '450.00')
  await page.locator('input.artwork-media__input').setInputFiles(TEST_IMAGE_PATH)
  await waitForImageReady(page)
}

/** Assert a mutating artwork response is 200 or 201, including body text on failure. */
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

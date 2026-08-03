import type { Page } from '@playwright/test'

/**
 * Fill a visible input and dispatch input/change so React controlled fields and
 * hooks like useFormStarted see the update (Playwright fill alone is not always enough).
 */
export async function fillAndTriggerInput(
  page: Page,
  selector: string,
  value: string,
) {
  const locator = page.locator(selector).first()
  await locator.waitFor({ state: 'visible', timeout: 10_000 })
  await locator.focus()
  await locator.fill(value)
  await locator.dispatchEvent('input')
  await locator.dispatchEvent('change')
}

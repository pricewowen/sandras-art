/** ISO 3166-2:CA subdivision codes used by the commission form. */
export const CA_PROVINCE_CODES = [
  'AB',
  'BC',
  'MB',
  'NB',
  'NL',
  'NS',
  'NT',
  'NU',
  'ON',
  'PE',
  'QC',
  'SK',
  'YT',
] as const

export type CaProvinceCode = (typeof CA_PROVINCE_CODES)[number]

const CODE_SET = new Set<string>(CA_PROVINCE_CODES)

export function isValidProvinceCode(value: string): boolean {
  return CODE_SET.has(value.trim().toUpperCase())
}

export function normalizeProvinceCode(value: string): string | null {
  const upper = value.trim().toUpperCase()
  return CODE_SET.has(upper) ? upper : null
}

export function validateProvinceCode(value: string): string | undefined {
  if (!value.trim()) return 'Province is required.'
  if (!isValidProvinceCode(value)) return 'Select a valid province or territory.'
  return undefined
}

import { describe, expect, it } from 'vitest'
import { isValidEmail } from '@/lib/validation/email'
import {
  passwordMeetsRequirements,
  validateNewPassword,
} from '@/lib/validation/password'
import { validateSignInForm } from '@/lib/validation/signIn'
import { isSignUpFormValid, validateSignUpForm } from '@/lib/validation/signUp'
import {
  emptyFulfillmentForm,
  validateFulfillmentForm,
} from '@/lib/validation/fulfillment'
import { FieldLimits } from '@/lib/validation/fieldLimits'

describe('isValidEmail', () => {
  it('accepts a simple local@domain address', () => {
    expect(isValidEmail('sandra@example.com')).toBe(true)
  })

  it('rejects missing domain', () => {
    expect(isValidEmail('not-an-email')).toBe(false)
  })
})

describe('passwordMeetsRequirements', () => {
  it('accepts a compliant password', () => {
    expect(passwordMeetsRequirements('Studio1!')).toBe(true)
  })

  it('rejects a password without a symbol', () => {
    expect(passwordMeetsRequirements('Studio12')).toBe(false)
  })

  it('rejects over-max length', () => {
    const tooLong = `${'Aa1!'.padEnd(FieldLimits.passwordMax + 1, 'x')}`
    expect(passwordMeetsRequirements(tooLong)).toBe(false)
    expect(validateNewPassword(tooLong)).toMatch(/or fewer/i)
  })
})

describe('validateSignInForm', () => {
  it('passes a valid email and password', () => {
    expect(
      validateSignInForm({ email: 'a@b.co', password: 'anything' }),
    ).toEqual({})
  })

  it('requires email and password', () => {
    const errors = validateSignInForm({ email: '', password: '' })
    expect(errors.email).toBeTruthy()
    expect(errors.password).toBeTruthy()
  })
})

describe('validateSignUpForm / isSignUpFormValid', () => {
  const valid = {
    firstName: 'Sandra',
    lastName: 'Armstrong',
    email: 'sandra@example.com',
    password: 'Studio1!',
    acceptedTerms: true,
  }

  it('accepts a complete valid form', () => {
    expect(validateSignUpForm(valid)).toEqual({})
    expect(isSignUpFormValid(valid)).toBe(true)
  })

  it('rejects when terms are not accepted', () => {
    const errors = validateSignUpForm({ ...valid, acceptedTerms: false })
    expect(errors.acceptedTerms).toBeTruthy()
    expect(isSignUpFormValid({ ...valid, acceptedTerms: false })).toBe(false)
  })
})

describe('validateFulfillmentForm', () => {
  it('accepts pickup without an address', () => {
    const errors = validateFulfillmentForm({
      ...emptyFulfillmentForm,
      fulfillmentMethod: 'pickup',
    })
    expect(errors).toEqual({})
  })

  it('requires address line 1 for drop-off', () => {
    const errors = validateFulfillmentForm({
      ...emptyFulfillmentForm,
      fulfillmentMethod: 'dropoff',
    })
    expect(errors.addressLine1).toBeTruthy()
  })
})

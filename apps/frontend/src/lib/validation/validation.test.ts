import { describe, expect, it } from 'vitest'
import { isValidEmail, normalizeEmail, validateEmail } from '@/lib/validation/email'
import {
  passwordMeetsRequirements,
  trimPassword,
  validateNewPassword,
} from '@/lib/validation/password'
import { normalizePersonName, validatePersonName } from '@/lib/validation/name'
import { validateSignInForm } from '@/lib/validation/signIn'
import { isSignUpFormValid, validateSignUpForm } from '@/lib/validation/signUp'
import {
  emptyFulfillmentForm,
  validateFulfillmentForm,
} from '@/lib/validation/fulfillment'
import { FieldLimits } from '@/lib/validation/fieldLimits'

// Smoke tests for the shared validation gates that run before auth-service and commission-service calls.
// These assert the client-side blockers, not the gateway or service responses.

describe('normalizeEmail / isValidEmail / validateEmail', () => {
  it('normalizes trim and lowercase', () => {
    expect(normalizeEmail('  Sandra@Example.COM  ')).toBe('sandra@example.com')
  })

  it('accepts aa@aa.ca style addresses and subdomains', () => {
    expect(isValidEmail('aa@aa.ca')).toBe(true)
    expect(isValidEmail('sandra@example.com')).toBe(true)
    expect(isValidEmail('user@mail.company.com')).toBe(true)
  })

  it('rejects incomplete or malformed addresses', () => {
    expect(isValidEmail('not-an-email')).toBe(false)
    expect(isValidEmail('a@b.c')).toBe(false)
    expect(isValidEmail('aa@b.ca')).toBe(false)
    expect(isValidEmail('a@aa.ca')).toBe(false)
    expect(isValidEmail('aa@aa.c')).toBe(false)
    expect(isValidEmail('aa@aa.12')).toBe(false)
    expect(isValidEmail('aa@@aa.ca')).toBe(false)
    expect(isValidEmail('aa@aa..ca')).toBe(false)
    expect(isValidEmail('.aa@aa.ca')).toBe(false)
    expect(isValidEmail('aa.@aa.ca')).toBe(false)
    expect(isValidEmail('aa @aa.ca')).toBe(false)
    expect(isValidEmail('aa@-aa.ca')).toBe(false)
    expect(isValidEmail(`${'a'.repeat(65)}@aa.ca`)).toBe(false)
  })

  it('returns a generic format error from validateEmail', () => {
    expect(validateEmail('a@b.c')).toBe('Enter a valid email address.')
    expect(validateEmail('')).toBe('Email is required.')
  })
})

describe('validatePersonName', () => {
  it('requires at least 2 characters after normalize', () => {
    expect(validatePersonName('A', 'First name')).toMatch(/at least 2/i)
    expect(validatePersonName('  Jo  ', 'First name')).toBeUndefined()
    expect(normalizePersonName("  O'Neil  ")).toBe("O'Neil")
  })
})

describe('trimPassword', () => {
  it('strips leading and trailing spaces only', () => {
    // Submit helpers use this so accidental edge spaces never reach auth-service.
    expect(trimPassword('  Studio1!  ')).toBe('Studio1!')
  })

  it('keeps spaces inside the password', () => {
    expect(trimPassword('Studio 1!')).toBe('Studio 1!')
  })
})

describe('passwordMeetsRequirements', () => {
  it('accepts a compliant password', () => {
    // Studio1! hits length, upper, digit, and symbol checklist rows.
    expect(passwordMeetsRequirements('Studio1!')).toBe(true)
  })

  it('rejects a password without a symbol', () => {
    // Checklist fails so isSignUpFormValid stays false even if other fields pass.
    expect(passwordMeetsRequirements('Studio12')).toBe(false)
  })

  it('rejects over-max length', () => {
    // Cap mirrors FieldLimits.passwordMax and auth-service @Size(max = 72).
    const tooLong = `${'Aa1!'.padEnd(FieldLimits.passwordMax + 1, 'x')}`
    expect(passwordMeetsRequirements(tooLong)).toBe(false)
    // Over-max is the only prose error. Composition lives in the checklist UI.
    expect(validateNewPassword(tooLong)).toMatch(/or fewer/i)
  })
})

describe('validateSignInForm', () => {
  it('passes a valid email and password', () => {
    // Empty error map is the gate that allows the auth-service login request.
    expect(
      validateSignInForm({ email: 'aa@aa.ca', password: 'anything' }),
    ).toEqual({})
  })

  it('requires email and password', () => {
    // Both keys must be present so the login button stays blocked on blanks.
    const errors = validateSignInForm({ email: '', password: '' })
    expect(errors.email).toBeTruthy()
    expect(errors.password).toBeTruthy()
  })
})

describe('validateSignUpForm / isSignUpFormValid', () => {
  // Baseline payload that should clear every field gate and the password checklist.
  const valid = {
    firstName: 'Sandra',
    lastName: 'Armstrong',
    email: 'sandra@example.com',
    password: 'Studio1!',
    acceptedTerms: true,
  }

  it('accepts a complete valid form', () => {
    // validateSignUpForm fills the error map. isSignUpFormValid also requires the checklist.
    expect(validateSignUpForm(valid)).toEqual({})
    expect(isSignUpFormValid(valid)).toBe(true)
  })

  it('rejects when terms are not accepted', () => {
    // acceptedTerms is client-only and never sent in the register body.
    const errors = validateSignUpForm({ ...valid, acceptedTerms: false })
    expect(errors.acceptedTerms).toBeTruthy()
    expect(isSignUpFormValid({ ...valid, acceptedTerms: false })).toBe(false)
  })
})

describe('validateFulfillmentForm', () => {
  it('accepts pickup without an address', () => {
    // Pickup omits address lines so the API never stores stale drop-off data.
    const errors = validateFulfillmentForm({
      ...emptyFulfillmentForm,
      fulfillmentMethod: 'pickup',
    })
    expect(errors).toEqual({})
  })

  it('requires address line 1 for drop-off', () => {
    // Drop-off must have line 1 before normalizeFulfillmentForApi builds the POST body.
    const errors = validateFulfillmentForm({
      ...emptyFulfillmentForm,
      fulfillmentMethod: 'dropoff',
    })
    expect(errors.addressLine1).toBeTruthy()
  })
})

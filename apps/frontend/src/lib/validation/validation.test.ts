import { describe, expect, it } from 'vitest'
import { isValidEmail } from '@/lib/validation/email'
import {
  passwordMeetsRequirements,
  trimPassword,
  validateNewPassword,
} from '@/lib/validation/password'
import { validateSignInForm } from '@/lib/validation/signIn'
import { isSignUpFormValid, validateSignUpForm } from '@/lib/validation/signUp'
import {
  emptyFulfillmentForm,
  validateFulfillmentForm,
} from '@/lib/validation/fulfillment'
import { FieldLimits } from '@/lib/validation/fieldLimits'

// Smoke tests for the shared validation gates that run before auth-service and commission-service calls.
// These assert the client-side blockers, not the gateway or service responses.

describe('isValidEmail', () => {
  it('accepts a simple local@domain address', () => {
    // Happy path used by sign-in, sign-up, and commission contact steps.
    expect(isValidEmail('sandra@example.com')).toBe(true)
  })

  it('rejects missing domain', () => {
    // Same pattern that blocks submit when the mailbox shape is incomplete.
    expect(isValidEmail('not-an-email')).toBe(false)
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
      validateSignInForm({ email: 'a@b.co', password: 'anything' }),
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

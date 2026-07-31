import { describe, expect, it } from 'vitest'
import { SignJWT } from 'jose'

import {
  getRoleFromToken,
  getRoleFromVerifiedToken,
} from '@/lib/auth/authEdge'

const SECRET = 'test-jwt-secret-at-least-32-characters-long'

async function signRole(role: string, expOffsetSec = 3600) {
  const key = new TextEncoder().encode(SECRET)
  return new SignJWT({ role })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime(Math.floor(Date.now() / 1000) + expOffsetSec)
    .sign(key)
}

describe('getRoleFromVerifiedToken', () => {
  it('accepts a valid HS256 token when JWT_SECRET matches', async () => {
    process.env.JWT_SECRET = SECRET
    const token = await signRole('ADMIN')
    await expect(getRoleFromVerifiedToken(token)).resolves.toBe('ADMIN')
  })

  it('rejects a tampered payload', async () => {
    process.env.JWT_SECRET = SECRET
    const token = await signRole('CUSTOMER')
    const [header, , signature] = token.split('.')
    // Forge a different role in the middle segment without resigning.
    const fakePayload = Buffer.from(JSON.stringify({ role: 'SUPER_ADMIN', exp: 9999999999 }))
      .toString('base64url')
    const tampered = `${header}.${fakePayload}.${signature}`
    await expect(getRoleFromVerifiedToken(tampered)).resolves.toBeNull()
  })

  it('rejects when JWT_SECRET is missing', async () => {
    delete process.env.JWT_SECRET
    const token = await signRole('CUSTOMER')
    await expect(getRoleFromVerifiedToken(token)).resolves.toBeNull()
  })
})

describe('getRoleFromToken', () => {
  it('still peeks role without verifying', async () => {
    const token = await signRole('CUSTOMER')
    expect(getRoleFromToken(token)).toBe('CUSTOMER')
  })
})

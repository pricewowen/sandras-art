import { describe, expect, it } from 'vitest'
import { SignJWT } from 'jose'

import {
  getRoleFromToken,
  getRoleFromVerifiedToken,
} from '@/lib/auth/authEdge'

const SECRET = 'test-jwt-secret-at-least-32-characters-long'

async function signRole(role: string, expOffsetSec = 3600, alg: 'HS256' | 'HS384' | 'HS512' = 'HS256') {
  const key = new TextEncoder().encode(SECRET)
  return new SignJWT({ role })
    .setProtectedHeader({ alg })
    .setExpirationTime(Math.floor(Date.now() / 1000) + expOffsetSec)
    .sign(key)
}

describe('getRoleFromVerifiedToken', () => {
  it('accepts a valid HS256 token when JWT_SECRET matches', async () => {
    process.env.JWT_SECRET = SECRET
    const token = await signRole('ADMIN')
    await expect(getRoleFromVerifiedToken(token)).resolves.toBe('ADMIN')
  })

  // jjwt may issue HS384 when JWT_SECRET is 48-63 bytes (local 61-char secrets).
  it('accepts HS384 tokens signed with the same secret', async () => {
    process.env.JWT_SECRET = SECRET
    const token = await signRole('CUSTOMER', 3600, 'HS384')
    await expect(getRoleFromVerifiedToken(token)).resolves.toBe('CUSTOMER')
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

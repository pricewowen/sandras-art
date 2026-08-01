'use client'

// Re-export shared session hook used by header, account, and admin layouts.
// State lives in AuthProvider. One GET /api/auth/session hop loads JWT role and profile.
// Sign-in and sign-out go through /api/auth/* bridges that set or clear the HttpOnly jwt cookie.
export { useAuth } from '@/components/auth/AuthProvider'

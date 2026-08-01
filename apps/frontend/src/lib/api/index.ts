// Gateway client barrel for the Next.js browser app.
// All hops go through BASE (BFF /api/v1 or gateway :8082), not microservices directly.
// Split by domain so feature code imports from @/lib/api without deep paths.
// Soft-fail vs throw lives in each domain module. Shared helpers are in ./http.
export * from './http'
// Catalog reads, facets, search, admin artwork CMS, and shop checkout (Stripe).
export * from './artworks'
// Login, signup, password reset, and account settings (HttpOnly cookie session).
export * from './auth'
// Commission form, guest links, customer inbox, and admin desk mutations.
export * from './commissions'
// Shop order reads and admin status updates (creates come from Stripe webhook).
export * from './orders'
// SUPER_ADMIN staff and customer account desk (auth-service user rows).
export * from './adminUsers'
// Admin AI draft helpers (describe, commission summary, draft reply).
export * from './ai'
// Studio vault panels for AI key and Instagram token status.
export * from './studioSettings'

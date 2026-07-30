// Auth package barrel: browser session helpers, Edge role decode, and API 401 handling.
// Browser never reads the JWT from document.cookie. Session UI uses /api/auth/session.
// Live hop is browser then /api/auth/session BFF then gateway :8082 then auth-service /auth/me.
export * from './auth'
// Edge-safe role decode used by middleware.ts. Signature still verified on the gateway.
export * from './authEdge'
// 401 and 404 helpers for account and admin detail catch blocks.
export * from './authApiError'
